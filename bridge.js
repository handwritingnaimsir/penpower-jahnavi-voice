
/* ==========================================
   PENPOWER AI ASSISTANT + JAHNAVI VOICE
   বাংলা উত্তর গ্রহণ, কণ্ঠে পাঠ ও বন্ধ
   ========================================== */

(function () {
  "use strict";

  const PARENT_ORIGIN = "https://penpowerbd.blogspot.com";

  let readyTimer = null;
  let requestToken = 0;

  function sendStatus(type, message) {
    if (window.parent !== window) {
      window.parent.postMessage(
        { type: type, message: message },
        PARENT_ORIGIN
      );
    }
  }

  function stopJahnavi() {
    requestToken++;

    if (readyTimer !== null) {
      clearInterval(readyTimer);
      readyTimer = null;
    }

    if (
      window.mithi &&
      typeof window.mithi.stop === "function"
    ) {
      window.mithi.stop();
    }
  }

  async function speakWithJahnavi(text, token) {
    try {
      const options = {
        speed: 1,
        writer_temp: 0.7,
        pitch_shift: 0.6,
        seed: Math.floor(Math.random() * 1000000)
      };

      await window.mithi.synth(
        text,
        "bn",
        "jahnavi",
        options,
        true
      );

      if (token === requestToken) {
        sendStatus(
          "PENPOWER_VOICE_DONE",
          "Voice completed"
        );
      }

    } catch (error) {

      if (
        String(error) !== "stopped" &&
        token === requestToken
      ) {
        console.error("Jahnavi Voice Error:", error);

        sendStatus(
          "PENPOWER_VOICE_ERROR",
          String(error)
        );
      }
    }
  }

  window.addEventListener("message", function (event) {

    if (event.origin !== PARENT_ORIGIN) return;
    if (event.source !== window.parent) return;

    const data = event.data;

    if (!data || typeof data.type !== "string") return;

    /* উত্তর শোনা বন্ধ করার নির্দেশ */
    if (data.type === "PENPOWER_STOP") {

      stopJahnavi();

      sendStatus(
        "PENPOWER_VOICE_STOPPED",
        "Voice stopped"
      );

      return;
    }

    /* নতুন উত্তর শোনার নির্দেশ */
    if (data.type !== "PENPOWER_SPEAK") return;

    const text = String(data.text || "").trim();

    if (!text) return;

    stopJahnavi();

    const token = requestToken;
    let attempts = 0;

    readyTimer = setInterval(function () {

      if (token !== requestToken) {
        clearInterval(readyTimer);
        readyTimer = null;
        return;
      }

      if (window.mithi && window.mithi.ready) {

        clearInterval(readyTimer);
        readyTimer = null;

        speakWithJahnavi(text, token);

      } else {

        attempts++;

        if (attempts >= 360) {

          clearInterval(readyTimer);
          readyTimer = null;

          sendStatus(
            "PENPOWER_VOICE_ERROR",
            "Voice engine is not ready"
          );
        }
      }

    }, 500);

  });

})();
