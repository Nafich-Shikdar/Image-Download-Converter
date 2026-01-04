chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "convert-image") {
    convertImage(message.imageUrl, message.format).then((dataUrl) => {
      sendResponse({ dataUrl: dataUrl });
    }).catch((error) => {
      console.error("Conversion failed:", error);
      sendResponse({ error: error.message });
    });
    return true; // async response এর জন্য জরুরি
  }
});

async function convertImage(url, format) {
  try {
    // ইমেজ ফেচ করা (CORS সমস্যা এড়াতে blob হিসেবে)
    const response = await fetch(url);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);

    // ক্যানভাস তৈরি করা
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d');
    
    // সাদা ব্যাকগ্রাউন্ড দেওয়া (PNG থেকে JPG তে ট্রান্সপারেন্সি কালো হওয়া ঠেকাতে)
    if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, bitmap.width, bitmap.height);
    }
    
    ctx.drawImage(bitmap, 0, 0);

    // কাঙ্খিত ফরমেটে কনভার্ট করা
    const blobResult = await canvas.convertToBlob({ type: format, quality: 0.95 });
    
    // Blob কে Data URL এ রূপান্তর (রিডার দিয়ে)
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blobResult);
    });

  } catch (err) {
    console.error(err);
    return null;
  }
}