// রাইট ক্লিক মেনু তৈরি করা
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "save-as-jpg",
    title: "Save as JPG",
    contexts: ["image"]
  });
  chrome.contextMenus.create({
    id: "save-as-png",
    title: "Save as PNG",
    contexts: ["image"]
  });
});

// মেনুতে ক্লিক করলে যা ঘটবে
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "save-as-jpg" || info.menuItemId === "save-as-png") {
    
    const format = info.menuItemId === "save-as-jpg" ? "image/jpeg" : "image/png";
    const extension = info.menuItemId === "save-as-jpg" ? "jpg" : "png";
    
    // ইমেজ প্রসেস করার জন্য অফস্ক্রিন ডকুমেন্ট তৈরি করা
    await setupOffscreenDocument("offscreen.html");

    // অফস্ক্রিন ডকুমেন্টে মেসেজ পাঠানো
    chrome.runtime.sendMessage({
      type: "convert-image",
      imageUrl: info.srcUrl,
      format: format
    }, (response) => {
      if (response && response.dataUrl) {
        // ডাউনলোড শুরু করা
        const timestamp = new Date().getTime();
        chrome.downloads.download({
          url: response.dataUrl,
          filename: `downloaded_image_${timestamp}.${extension}`
        });
      }
    });
  }
});

// অফস্ক্রিন ডকুমেন্ট সেটআপ ফাংশন (ইমেজ কনভারশনের জন্য জরুরি)
let creating; 
async function setupOffscreenDocument(path) {
  const offscreenUrl = chrome.runtime.getURL(path);
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [offscreenUrl]
  });

  if (existingContexts.length > 0) {
    return;
  }

  if (creating) {
    await creating;
  } else {
    creating = chrome.offscreen.createDocument({
      url: path,
      reasons: ['BLOBS'],
      justification: 'To convert images to specific formats',
    });
    await creating;
    creating = null;
  }
}