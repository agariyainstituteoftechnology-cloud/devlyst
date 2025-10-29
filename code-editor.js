// ===================================================
//  STEP 1: SELECTORS (HTML Elements ko JS se connect karna)
// ===================================================
// Yahaan hum elements (HTML ke parts) ko select kar rahe hain
// taake unka data hum JS ke through access aur modify kar saken

const htmlInput = $(".html-input"),   
      cssInput = $(".css-input"),     
      jsInput = $(".js-input"),       
      saveBtn = $(".save"),  
      outputFrame = $(".output"),     
      downloadBtn = $(".downloadBtn"),
      toggleOutputBtn = $(".toggleOutput"), 
      outputBox = $(".output-section");

//  Popup elements (File import popup ke andar jo chezein hain)
const popup = $("#filePopup"),       
      popupTitle = $("#popupTitle"),  
      fileURL = $("#fileURL"),       
      localFile = $("#localFile"),    
      openBtn = $("#openBtn"),        
      cancelBtn = $("#cancelBtn"),    
      popupClose = $("#popupClose"),  
      urlList = $("#urlList"),        
      addURLBtn = $("#addURL"),      
      urlError = $("#urlError");


// ===================================================
//  STEP 2: VARIABLES (Global states store karne ke liye)
// ===================================================

let currentType = null;   // currentType batata hai abhi user kaunsi file type (html, css, js) ke sath kaam kar raha hai.null ka matlab hota hai: abhi koi value nahi hai ya khali hai, lekin future mai kuch daalenge.
let urlArray = [];        // ek array hai jisme user ke add kiye hue URLs temporarily store hote hain. ( [] )abhi array khaali hai,lekin baad mai isme URLs (links / file paths) add karenge.”


// ===================================================
//  STEP 3: setEditorContent FUNCTION
// ===================================================
// Ye function kisi bhi editor (HTML / CSS / JS) me content set karne ke kaam aata hai
//(type, text) → ye parameters hain.
function setEditorContent(type, text) {
  if (type === "html") htmlInput.val(text); //type → ye batayega kis editor ka content daalna hai (HTML / CSS / JS)
  else if (type === "css") cssInput.val(text); //ye actual code/text hoga jo editor me dikhana hai
  else if (type === "js") jsInput.val(text);   //.val(text) → jQuery ka function hai jo kisi input/textarea me value set karta hai.
}
//

// ===================================================
//  STEP 4: OUTPUT RENDER (Code run karwana aur iframe me show karna)
// ===================================================
// Save button pe click hone par iframe ke andar live output generate hota hai

saveBtn.on("click", () => {                     //.on("click") ka matlab: “jab click ho to ye function chalao.”
  try {
    const doc = outputFrame[0].contentDocument; // Iframe ka document access karte hain
    doc.open();                                 // Document ko open karte hain naya content likhne ke liye
    doc.write(htmlInput.val());                 // HTML editor ka code iframe me likh dete hain

    // CSS ko <style> tag ke andar iframe ke <head> me inject karte hain
    const styleEl = doc.createElement("style");
    styleEl.textContent = cssInput.val();
    doc.head.appendChild(styleEl);

    // JS ko <script> tag ke andar iframe ke <body> me inject karte hain
    const scriptEl = doc.createElement("script");
    scriptEl.textContent = jsInput.val();
    doc.body.appendChild(scriptEl);

    doc.close();  // Iframe document close karte hain (render finalize)
  } catch (err) {
    alert("Error rendering output: " + err.message); // Agar kuch error aaye toh alert dikha do
  }
});


// ===================================================
// STEP 5: DOWNLOAD FEATURE
// ===================================================

// ========================= DOWNLOAD FEATURE =========================

// Download button pe click hone par filename popup khulta hai
downloadBtn.on("click", () => {
  $("#filenamePopup").attr("aria-hidden", "false");
  $("#filenameInput").val("devlyst_output.html").focus();
  $("#filenameError").text("");
});

// Filename popup buttons
$("#filenameSaveBtn").on("click", () => {
  const fileName = $("#filenameInput").val().trim();
  const errorEl = $("#filenameError");

  // Validation: empty check
  if (!fileName) return errorEl.text("Please enter a file name.");

  // Validation: extension check
  if (!fileName.endsWith(".html")) {
    return errorEl.text("File name must end with extension (.html)");
  }

  // Proceed with download
  const html = htmlInput.val().trim(),
        css = cssInput.val(),
        js = jsInput.val();

  const fullHTML = /<html/i.test(html)
    ? html
    : `<!doctype html>
<html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}<script>${js}<\/script></body></html>`;

  const blob = new Blob([fullHTML], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = $("<a>")[0];
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);

  // Close popup
  $("#filenamePopup").attr("aria-hidden", "true");
});

$("#filenameCancelBtn, #closeFilenamePopup").on("click", () => {
  $("#filenamePopup").attr("aria-hidden", "true");
});


// ===================================================
//  STEP 6: FILE POPUP LOGIC (External ya Local file load karna)
// ===================================================

//  Popup open karne ka function
function openPopupFor(type) {
  currentType = type;                               // File type store kar lo (html/css/js)
  popupTitle.text(`Open ${type.toUpperCase()} file`); // Popup title set karo
  fileURL.val("");                                  // URL input clear karo
  localFile.val("");                                // File input clear karo
  urlError.hide().text("");                         // Error message hide karo
  popup.attr("aria-hidden", "false");               // Popup show karo
  fileURL.focus();                                  // Cursor URL input me le aao
}

//  Popup close karne ka function
function closePopup() {
  popup.attr("aria-hidden", "true");  // Popup hide karo
  currentType = null;                 // Type reset
  urlArray = [];                      // URL list empty
  renderURLList();                    // URL list UI update
  urlError.hide().text("");           // Error message hide
}

//  File icon click hone par popup open hota hai
$(".file-icon").on("click", function () {
  openPopupFor($(this).data("type")); // Data-type ke hisaab se openPopupFor call hota hai
});


// ===================================================
//  URL LIST RENDER KARNA
// ===================================================
// Ye function har dafa URL list ko update karta hai jab koi URL add ya remove hoti hai

function renderURLList() {
  urlList.empty(); // Pehle purani list clear karo
  if (urlArray.length === 0) {
    urlList.addClass("empty").text("No URLs added."); // Agar koi URL nahi hai to message dikhao
    return;
  }
  urlList.removeClass("empty");
  $.each(urlArray, function (i, url) {
    urlList.append(`
      <div class="url-item">
        <span>${url}</span>
        <div class="url-actions">
          <button class="btn-remove" data-index="${i}">Remove</button>
        </div>
      </div>
    `);
  });
}


// ===================================================
//  URL REMOVE KARNE KA CODE
// ===================================================

$(document).on("click", ".btn-remove", function () {
  const index = $(this).data("index"); // Clicked URL ka index le lo
  urlArray.splice(index, 1);           // Array se remove kar do
  renderURLList();                     // UI update karo
});


// ===================================================
//  ADD URL BUTTON LOGIC
// ===================================================

addURLBtn.on("click", function () {
  const url = fileURL.val().trim();         // Input me likha URL le lo
  const urlPattern = /^(https?:\/\/[^\s]+)$/i; // Regex to validate correct URL

  // Agar input empty hai
  if (!url) return urlError.show().text("Please enter a URL first!");
  // Agar format galat hai
  if (!urlPattern.test(url))
    return urlError.show().text("Invalid URL! Use http:// or https://");

  // Sahi URL ho to array me add kar do
  urlArray.push(url);
  renderURLList();     // List update karo
  fileURL.val("").focus(); // Input clear aur focus wapas
  urlError.hide().text(""); // Error hide
});


// ===================================================
//  OPEN BUTTON (URL / FILE LOAD KARNA)
// ===================================================

openBtn.on("click", async function () {
  if (!currentType) return closePopup(); // Agar koi type selected nahi hai to popup band

  const local = localFile[0].files[0]; // Local file select kiya gaya hai ya nahi check karo
  if (local) {
    const reader = new FileReader();
    reader.onload = e => {
      setEditorContent(currentType, e.target.result); // File ka content editor me set karo
      closePopup();
    };
    reader.readAsText(local); // File read karo
    return;
  }

  // Agar user ne multiple URLs add kiye hain
  if (urlArray.length > 0) {
    try {
      let combined = "";
      for (const url of urlArray) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        combined += (await res.text()) + "\n";
      }
      setEditorContent(currentType, combined); // Combined content editor me daal do
      closePopup();
    } catch (err) {
      urlError.show().text("Error loading URLs: " + err.message);
    }
    return;
  }

  // Agar sirf ek URL diya gaya hai
  const singleURL = fileURL.val().trim();
  if (singleURL) {
    try {
      const res = await fetch(singleURL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      setEditorContent(currentType, text);
      closePopup();
    } catch (err) {
      urlError.show().text("Failed to load URL: " + err.message);
    }
    return;
  }

  // Agar user ne kuch bhi nahi diya
  urlError.show().text("Please enter at least one URL or choose a file.");
});


// ===================================================
//  POPUP CLOSE EVENTS (Cancel, X button, Escape key)
// ===================================================

cancelBtn.on("click", closePopup);   // Cancel button se close
popupClose.on("click", closePopup);  // X button se close

$(document).on("keydown", e => {     // ESC key dabane par close
  if (e.key === "Escape") closePopup();
});


// ===================================================
//  STEP 7: FULLSCREEN TOGGLE FEATURE
// ===================================================
// Ye feature output section ko fullscreen aur normal mode me toggle karta hai

toggleOutputBtn.on("click", function () {
  outputBox.toggleClass("fullscreen"); // Fullscreen class toggle hoti hai
  const isFull = outputBox.hasClass("fullscreen"); // Check karte hain abhi fullscreen hai ya nahi
  $(this)
    .attr("src", isFull ? "./imgs/fullscreen.png" : "./imgs/fullscreen.png") // Icon update hota hai
    .attr("title", isFull ? "Exit full screen" : "Full screen");       // Tooltip text bhi change hota hai
});
