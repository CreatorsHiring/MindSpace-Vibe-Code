import dayjs from 'https://unpkg.com/dayjs@1.11.10/esm/index.js'; 

const today = dayjs().format('dddd, MMMM D, YYYY');


const botMessages = [
{
  start: "Namste! let me get some basic details"
},
{
   start2: "What is your phone number?"
},
{
    start3: "What is your location? (you may only type city name)"
},
];

const cropBySeason = {
  rabi: ["Wheat", "Barley", "Mustard", "Peas"],
  kharif: ["Rice", "Maize", "Millets", "Cotton"],
  zaid: ["Pumpkin", "Cucumber", "Watermelon", "Fodder"],
};

let chosenCrops = [];

let currentStep = 1;
let userLocation = "";
let awaitingCropSelection = false;


let html ="";

html += `
    <div class="chatBox">

      <div class="bot-message">

        <p>${botMessages[0].start}</p>

        <p>${botMessages[1].start2}</p>

      </div> 

    </div>
`;

document.querySelector(".bot-main-content").innerHTML = html;



document.querySelector(".send-button").addEventListener("click", () => handelUserMessages());

document.querySelector(".input-box").addEventListener("keydown", (event) => {
  if(event.key === "Enter"){
    handelUserMessages();
  }
});

function getCredentials(chatBox){
  const value = document.querySelector(".input-box").value;

if(currentStep === 1){
 if(!/^\d{10}$/.test(value)){
    const botDiv = document.createElement("div");
    botDiv.classList.add('bot-message');
    botDiv.innerHTML = `<p>Please Enter a valid phone number</p>`;
    chatBox.appendChild(botDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    console.log(currentStep);
    
    return;
  }
}

if(currentStep === 1){
    const phoneNumber =  value;
    console.log(phoneNumber);
}

  currentStep++;
  console.log(currentStep);

  if (currentStep === 2){
    const botDiv = document.createElement("div");
    botDiv.classList.add('bot-message');
    botDiv.innerHTML = `<p>${botMessages[2].start3}<p/>`;

    chatBox.appendChild(botDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

  }

  if(currentStep === 3){
    userLocation = value;
    console.log(userLocation);
  }

  if(currentStep === 3){
    const botDiv = document.createElement("div");
    botDiv.classList.add('bot-message');
    botDiv.innerHTML = `<p> Please choose from the services given below(Type them in chat)</p>
    
   <ol>
   <li>Weather (Type weather)</li>
   <li>Seasonal crops? (Type seasonal)</li>
   <li>Market (Type market)</li>
   <li>News (Type news)</li>
   <li>Fertilizers (Type fertilizers)</li>
   </ol>
   `;

    chatBox.appendChild(botDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

}

const apiKey = "49b295069f52f65342ce3895f82c8aa5";

async function weather(chatBox) {
    const value = document.querySelector('.input-box').value.trim();
    const botDiv = document.createElement('div');
     botDiv.classList.add('bot-message');

        if (value.toLowerCase().includes("weather")) {
        // Default city
        let city = `${userLocation}` || "Delhi";

        // Try to extract city if user typed like "weather in London"
        const words = value.toLowerCase().split(" ");
        const inIndex = words.indexOf("in");
        if (inIndex !== -1 && words[inIndex + 1]) {
            city = words[inIndex + 1];
        }

        try {
            // Get weather directly by city
            const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
            const weatherRes = await fetch(weatherUrl);
            const weatherData = await weatherRes.json();

            if (weatherRes.ok) {
                botDiv.innerHTML = `
                  <p>🌤️ Weather in <b>${weatherData.name}, ${weatherData.sys.country}</b>:</p>
                  <p>${weatherData.weather[0].description}, Temp: ${weatherData.main.temp}°C</p>
                  <p>Humidity: ${weatherData.main.humidity}%, Wind: ${weatherData.wind.speed} m/s</p>
                  <hr>
                  <div>
                    <ol>
                    <li>Seasonal crops? (Type seasonal)</li>
                    <li>Market (Type market)</li>
                    <li>News (Type news)</li>
                    <li>Fertilizers (Type fertilizers)</li>
                    </ol>
                    <p>Choose from the above services (type the key word in chat)</p>
                  </div>
                  
                  `;
            } else {
                botDiv.innerHTML = `
                <p>❌ Couldn't find weather for "${city}".</p>
                <p>Please check the spellings and re-type it like {weather in hyderabad} and dont use any shortcuts even though you type it correct if it doesnt work then type the nearest big city</p>
                `;
            }
        } catch (err) {
            botDiv.innerHTML = `
            <p>⚠️ Error fetching weather data.</p>
            <p>Check your internet connection or try again later</p>
            `;
            console.error(err);
        }
    } 

    chatBox.appendChild(botDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
};

function getSeason() {
  const month = new Date().getMonth() + 1;  
  // JS months: 0 = Jan, 11 = Dec, so we add +1 to make it 1–12

  if (month >= 11 || month <= 3) return "rabi";   
  // Nov (11), Dec (12), Jan (1), Feb (2), Mar (3)

  if (month >= 6 && month <= 10) return "kharif"; 
  // Jun (6), Jul (7), Aug (8), Sep (9), Oct (10)

  if (month >= 3 && month <= 6) return "zaid";    
  // Mar (3), Apr (4), May (5), Jun (6)
}

function getCropBySeason(chatBox){
  const season = getSeason();
  const crops = cropBySeason[season];

  const botDiv = document.createElement('div');
  botDiv.classList.add("bot-message");
  botDiv.innerHTML = `
   <p>🌱 Current season is <b>${season.toUpperCase()}</b>.</p>
   <p>Todays date is : <b>${today}</b></p>
   <p>Recommended crops:</p>
    <ul>
      ${crops.map(crop => `<li>${crop}</li>`).join("")}
    </ul>
     <p>What crops do you choose to grow from the suggestions or what crops are you already growing just type them in chat</p>
  `;

 

  chatBox.appendChild(botDiv);
  chatBox.scrollTop = chatBox.scrollHeight; 
  awaitingCropSelection = true;
}

function handleCropInput(value, chatBox) {
  const lower = value.toLowerCase();
  if (lower === "no") {
    awaitingCropSelection = false;
    const botDiv = document.createElement('div');
    botDiv.classList.add('bot-message');
    botDiv.innerHTML = `<p>✅ Saved crops: ${chosenCrops.length ? chosenCrops.join(', ') : 'None'}</p>`;
    chatBox.appendChild(botDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    console.log("Final selected crops:", chosenCrops);
    return;
  }

  // allow comma-separated list or single crop
  const crops = value.split(',').map(s => s.trim()).filter(Boolean);
  chosenCrops.push(...crops);

  const botDiv = document.createElement('div');
  botDiv.classList.add('bot-message');
  botDiv.innerHTML = `<p>✅ Added: ${crops.join(', ')}. Add more or type <b>no</b> to finish.</p>`;
  chatBox.appendChild(botDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
}



function handelUserMessages(){
 const value = document.querySelector(".input-box").value;
 if(!value) return;

 const chatBox = document.querySelector(".chatBox");

 const userDiv = document.createElement("div");
 userDiv.classList.add('user-message');
 userDiv.innerHTML = `<p>${value}</p>`;
 chatBox.appendChild(userDiv);

 if (awaitingCropSelection) {
    handleCropInput(value, chatBox);
    document.querySelector('.input-box').value = '';
    return; // important: do not fall through to credential handlers
  }

 
 getCredentials(chatBox);

 if(value.toLowerCase().includes("weather")){
    weather(chatBox);
    document.querySelector('.input-box').value = '';
    return;
 }else if(value.toLowerCase().includes("seasonal")){
    getCropBySeason(chatBox);
    document.querySelector('.input-box').value = '';
    return;
 }

 
 
 document.querySelector('.input-box').value = '';
 chatBox.scrollTop = chatBox.scrollHeight;
}