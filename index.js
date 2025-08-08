// index.js
const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(bodyParser.json());

const LINE_TOKEN = process.env.LINE_ACCESS_TOKEN;

// ฟังก์ชันช่วยยิง Quick Replies กลับ LINE
async function replyLine(replyToken, messages) {
  await axios.post(
    'https://api.line.me/v2/bot/message/reply',
    { replyToken, messages },
    { headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LINE_TOKEN}`
      }
    }
  );
}

// รับคำขอจาก Dialogflow
app.post('/api/webhook', async (req, res) => {
  const intent = req.body.queryResult.intent.displayName;
  const replyToken = req.body.originalDetectIntentRequest.payload.data.replyToken;

  if (intent === 'Welcome_Intent') {
    const msg = {
      type: 'text',
      text: 'สวัสดีค่ะ ร้านของเรายินดีให้บริการ 🍽️ คุณต้องการทำอะไรคะ?',
      quickReply: {
        items: [
          { type:'action', action:{ type:'message', label:'📅 จองโต๊ะ', text:'จองโต๊ะ' } },
          { type:'action', action:{ type:'message', label:'🍛 ดูเมนู', text:'ดูเมนู' } },
          { type:'action', action:{ type:'message', label:'📞 ติดต่อร้าน', text:'ติดต่อร้าน' } },
          { type:'action', action:{ type:'message', label:'📍 พิกัดร้าน', text:'พิกัดร้าน' } }
        ]
      }
    };
    await replyLine(replyToken, [msg]);
  }

  // ...เพิ่มกรณี Intent อื่นๆ ตามต้องการ

  res.sendStatus(200);
});

module.exports = app;
