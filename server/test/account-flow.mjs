import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import mongoose from "mongoose";
import app from "../index.js";
import User from "../models/auth.js";

// This suite only creates data in a fresh database on the local test MongoDB.
test("new and returning users can use the Q&A API", async (t) => {
  process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/stackoverflow_test_" + randomBytes(8).toString("hex");
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  async function request(method, path, body, token) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = "Bearer " + token;
    return fetch("http://127.0.0.1:" + server.address().port + path, {
      method, headers, body: body && JSON.stringify(body),
    });
  }

  assert.equal((await request("GET", "/health")).status, 200);
  await User.init();
  const account = { name: "Demo", email: "demo@example.invalid", password: "DemoPass123" };
  const signup = await request("POST", "/user/signup", account);
  assert.equal(signup.status, 200);
  const session = await signup.json();
  assert.ok(session.token);
  assert.equal(session.result.password, undefined);
  assert.equal((await request("POST", "/user/signup", account)).status, 409);
  assert.equal((await request("POST", "/user/login", { ...account, password: "incorrect" })).status, 401);
  const login = await request("POST", "/user/login", account);
  assert.equal(login.status, 200);
  const { token, result } = await login.json();
  assert.equal(result._id, session.result._id);

  const question = { questionTitle: "Test question", questionBody: "What is a stack?", questionTags: ["cs"] };
  assert.equal((await request("POST", "/questions/Ask", question)).status, 401);
  assert.equal((await request("POST", "/questions/Ask", question, token)).status, 200);
  const questions = async () => (await request("GET", "/questions/get")).json();
  const [posted] = await questions();
  assert.equal(posted.userId, result._id);
  assert.equal((await request("PATCH", "/questions/vote/" + posted._id, { value: "upVote" }, token)).status, 200);
  assert.equal((await request("PATCH", "/answer/post/" + posted._id, { answerBody: "Last in, first out." }, token)).status, 200);
  const [answered] = await questions();
  assert.deepEqual(answered.upVote, [result._id]);
  assert.equal(answered.noOfAnswers, 1);
  assert.equal(answered.answer[0].userId, result._id);
  assert.equal((await request("PATCH", "/answer/delete/" + posted._id, { answerId: answered.answer[0]._id }, token)).status, 200);
  assert.equal((await questions())[0].noOfAnswers, 0);
  const profile = await request("PATCH", "/user/update/" + result._id, { name: "Demo User", tags: ["cs"] }, token);
  assert.equal(profile.status, 200);
  assert.equal((await profile.json()).password, undefined);
  assert.equal((await request("DELETE", "/questions/delete/" + posted._id, undefined, token)).status, 200);
  assert.equal((await questions()).length, 0);
});
