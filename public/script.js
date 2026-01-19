const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");

let userId = "user_" + Math.random().toString(36).substring(2, 10);

function addMessage(text, cls) {
  const div = document.createElement("div");
  div.className = cls;
  div.textContent = text;
  chatBox.appendChild(div);

  // Auto-scroll only if user is near bottom
  const isAtBottom =
    chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight < 80;

  if (isAtBottom) {
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

/* BOT TYPING EFFECT + SMART SCROLL */
function typeBotMessage(text) {
  const div = document.createElement("div");
  div.className = "bot";
  div.textContent = "";
  chatBox.appendChild(div);

  let i = 0;
  const typing = setInterval(() => {
    if (i < text.length) {
      div.textContent += text[i];
      i++;

      const isAtBottom =
        chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight < 80;

      if (isAtBottom) {
        chatBox.scrollTop = chatBox.scrollHeight;
      }

    } else {
      clearInterval(typing);
    }
  }, 20);
}

async function send() {
  const text = userInput.value.trim();
  if (!text) return;

  addMessage(text, "user");
  userInput.value = "";

  try {
    const res = await fetch("/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: text,
        userId: userId
      })
    });

    const data = await res.json();
    typeBotMessage(data.answer);

  } catch {
    typeBotMessage("Network error. Please try again.");
  }
}

/* MIC */
function startMic() {
  if (!("webkitSpeechRecognition" in window)) {
    alert("Mic not supported in this browser");
    return;
  }

  const rec = new webkitSpeechRecognition();
  rec.lang = "en-IN";

  rec.onresult = e => {
    userInput.value = e.results[0][0].transcript;
    send();
  };

  rec.start();
}