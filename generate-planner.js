// 필요한 모듈을 가져옵니다. `npm install node-fetch@2`로 설치하세요.
const fetch = require('node-fetch');

// Vercel에서 함수로 실행될 메인 핸들러
module.exports = async (req, res) => {
  // API 키는 Vercel 환경 변수에서 가져와 안전하게 사용합니다.
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

  // POST 요청이 아니면 405 에러 반환
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST 메소드만 허용됩니다.' });
  }

  // 요청 본문에서 프롬프트 가져오기
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: '프롬프트가 누락되었습니다.' });
  }

  try {
    // OpenAI API 호출
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo", // 사용하려는 모델명으로 변경 가능
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7
      })
    });

    if (!response.ok) {
        const errorData = await response.json();
        console.error('API 호출 오류:', errorData);
        // API 오류를 클라이언트에 전달
        return res.status(response.status).json({ error: 'AI API 호출 실패', details: errorData });
    }

    const data = await response.json();
    // 성공적인 응답을 클라이언트로 그대로 전달
    res.status(200).json(data);

  } catch (error) {
    console.error('서버 측 오류:', error);
    res.status(500).json({ error: '백엔드 서버 오류 발생' });
  }
};