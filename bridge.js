
// ==========================================
// Penpower AI Assistant ↔ Jahnavi Voice Bridge
// বাংলা উত্তর গ্রহণ ও জাহ্নবী কণ্ঠে পাঠানো
// ==========================================

const ALLOWED_ORIGIN = "https://penpowerbd.blogspot.com";

window.addEventListener("message", function (event) {

  // শুধু Penpower ওয়েবসাইটের বার্তা গ্রহণ করবে
  if (event.origin !== ALLOWED_ORIGIN) return;

  const data = event.data;

  if (!data || data.type !== "PENPOWER_SPEAK") return;

  const text = String(data.text || "").trim();

  if (!text) return;

  // ভয়েস প্রস্তুত হলে উত্তরটি পড়বে
  const waitForVoice = setInterval(function () {

    if (!window.mithi || !window.mithi.ready) return;

    clearInterval(waitForVoice);

    // বাংলা ভাষা নির্বাচন
    const bengali = [...document.querySelectorAll(".lang")]
      .find(button => button.title === "Bengali");

    if (bengali) bengali.click();

    // Jahnavi কণ্ঠ নির্বাচন
    const jahnavi = [...document.querySelectorAll(".voice")]
      .find(item => item.textContent.includes("Jahnavi"));

    if (jahnavi) jahnavi.click();

    // উত্তর বসানো
    const textBox = document.getElementById("text");
    textBox.value = text;
    textBox.dispatchEvent(new Event("input", { bubbles: true }));

    // Speak বাটনে ক্লিক
    document.getElementById("speak").click();

  }, 500);

});
