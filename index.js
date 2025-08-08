// index.js
const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');
require('dotenv').config();

const app = express();
// parse application/json
app.use(bodyParser.json());

/**
 * Health check at root
 * - ให้เรียกดูสถานะผ่านเบราว์เซอร์ได้ (ไม่ใช่ 404)
 */
app.get('/', (req, res) => {
  res.send('Line-Dialogflow Bot is up and running!');
});

/**
 * LINE Verify
 * - LINE จะส่ง GET มายืนยัน webhook ก่อน
 * - ต้องตอบ 200 เพื่อให้ Verify ผ่าน
 */
app.get('/api/webhook', (req, res) => {
  res.status(200).send('OK');
});

const LINE_TOKEN = process.env.LINE_ACCESS_TOKEN;

/**
 * Helper to reply messages via LINE Reply API
 */
async function replyLine(replyToken, messages) {
  await axios.post(
    'https://api.line.me/v2/bot/message/reply',
    { replyToken, messages },
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LINE_TOKEN}`,
      },
    }
  );
}

/**
 * Webhook endpoint for Dialogflow
 * - รับ POST จาก Dialogflow เมื่อ Intent ไหนเปิดใช้ webhook
 * - เลือกตอบตาม intent.displayName
 */
app.post('/api/webhook', async (req, res) => {
  try {
    const intent = req.body.queryResult.intent.displayName;
    // LINE replyToken ถูกแนบอยู่ใน originalDetectIntentRequest
    const replyToken =
      req.body.originalDetectIntentRequest.payload.data.replyToken;

    // ตัวอย่าง: ตอบ Quick Replies ใน Welcome_Intent
    if (intent === 'Welcome_Intent') {
      const message = {
        type: 'text',
        text: 'สวัสดีค่ะ ร้านของเรายินดีให้บริการ 🍽️ คุณต้องการทำอะไรคะ?',
        quickReply: {
          items: [
            {
              type: 'action',
              action: { type: 'message', label: '📅 จองโต๊ะ', text: 'จองโต๊ะ' },
            },
            {
              type: 'action',
              action: { type: 'message', label: '🍛 ดูเมนู', text: 'ดูเมนู' },
            },
            {
              type: 'action',
              action: { type: 'message', label: '📞 ติดต่อร้าน', text: 'ติดต่อร้าน' },
            },
            {
              type: 'action',
              action: { type: 'message', label: '📍 พิกัดร้าน', text: 'พิกัดร้าน' },
            },
          ],
        },
      };
      await replyLine(replyToken, [message]);
    }

    // TODO: เพิ่มกรณี Intent อื่น ๆ ตามที่ออกแบบไว้
    // else if (intent === 'BookTable_Intent') { ... }
    // else if (intent === 'ProvideReservationDetails_Intent') { ... }

    // ตอบกลับ Dialogflow ว่าเรียบร้อย
    res.sendStatus(200);
  } catch (err) {
    console.error('Error in /api/webhook:', err);
    // ส่ง 500 กลับ Dialogflow เพื่อให้ลองใหม่
    res.sendStatus(500);
  }
});

// สำหรับ Vercel: export app
module.exports = app;
