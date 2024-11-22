// Import Google Generative AI SDK as a module

import { GoogleGenerativeAI } from "@google/generative-ai";

// Global variable for the API key
let API_KEY;
// Set up your Gemini API key: https://aistudio.google.com/app/apikey
let model;

// Function to fetch and set the API key - comment out if you have your own API key, paste below.
async function setApiKey() {
    try {
        const response = await fetch('/api/get-api-key/');
        const data = await response.json();
        if (data.apiKey) {
            console.log('API Key:', data.apiKey);
            API_KEY = data.apiKey;
            const genAI = new GoogleGenerativeAI(API_KEY);
            model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        } else {
            console.error('Failed to fetch API key:', data.error);
        }
    } catch (error) {
        console.error('Error fetching API key:', error);
    }
}

async function getGeminiResponse(prompt) {
    await setApiKey(); 
    try {
        const result = await model.generateContent(prompt);  // Use generateContent here
        const geminiText = result.response.text() || "No response from Gemini.";
        console.log("Google Gemini response:", geminiText);
        return geminiText;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return "Unable to fetch Gemini response.";
    }
}
console.log("Reached createWrapElement() function and it is loaded.")
async function createWrapElement(wrapData) {
    const tracks = wrapData.top_tracks.items;
    const artists = wrapData.top_artists.items;
    const userName = wrapData.user_profile.display_name;

    document.getElementById("nextSlide").style.display = "inline-block";
    document.getElementById("prevSlide").style.display = "inline-block";

    let totalMinutes = tracks.reduce((sum, track) => sum + track.duration_ms / 60000, 0).toFixed(2);

    const prompt = `Summarize this Spotify wrap data for user ${userName}: top genres are ${artists[0].genres[0]}, ${artists[1].genres[0]}, and ${artists[2].genres[0]}. 
                    Top artist is ${artists[0].name}, top track is ${tracks[0].name}, total listening time is ${totalMinutes} minutes.
                    Additionally, provide a Gemini insight based on this data - what can you infer about this user?
                    What are some interesting facts or trends you can identify?
                    Is the user likely to enjoy a specific genre or artist? Why or why not?
                    What are some recommendations you can provide based on this data?
                    Output only plain text with no formatting, markdown, or HTML tags. 
                    Keep the response under 1000 characters, but over 600.
                    `;

    // Wait for the response from Gemini API
    const geminiText = await getGeminiResponse(prompt);

    let slide1 = `<div class="slide" id="0"><h2>Hello ${userName}, welcome to your wrapped</h2></div>`;
    let slide2 = `<div class="slide" id="1"><h2>Your Top Listened to Genre is ${artists[0].genres[0]}</h2></div>`;
    let slide3 = `<div class="slide" id="2"><h2>Your Top 5 Listened to Genres are</h2><p>${artists[0].genres[0]}<br>${artists[1].genres[0]}<br>${artists[2].genres[0]}</p></div>`;
    let slide4 = `<div class="slide" id="3"><h2>Your Top Listened to Artist is ${artists[0].name}</h2><img src="${artists[0].images[2].url}" alt="Image description" width="160" height="160" /></div>`;
    let slide5 = `<div class="slide" id="4"><h2>Your Top Listened to Artists are</h2><p>${artists[0].name}<br><img src="${artists[0].images[2].url}" alt="Image description" width="160" height="160" /><br>${artists[1].name}<br><img src="${artists[1].images[2].url}" alt="Image description" width="160" height="160" /><br>${artists[2].name}<br><img src="${artists[2].images[2].url}" alt="Image description" width="160" height="160" /></p></div>`;
    let slide6 = `<div class="slide" id="5"><h2>Your Top Listened to song is ${tracks[0].name}</h2><iframe src="https://open.spotify.com/embed/track/${tracks[0].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe></div>`;
    let slide7 = `<div class="slide" id="6"><h2>Your Top Listened to songs are</h2><p>${tracks[0].name}<br><iframe src="https://open.spotify.com/embed/track/${tracks[0].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe><br>${tracks[1].name}<br><iframe src="https://open.spotify.com/embed/track/${tracks[1].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe><br>${tracks[2].name}<iframe src="https://open.spotify.com/embed/track/${tracks[2].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe></p></div>`;
    let slide8 = `<div class="slide" id="7"><h2>You Listened to ${artists.length} Unique Artists This Year!</h2></div>`;
    let slide9 = `<div class="slide" id="8"><h2>The Total Length of your top tracks is ${totalMinutes} Minutes!</h2></div>`;
    let slide10 = `<div class="slide" id="9"><h2>Gemini Insights:</h2><p>${geminiText}</p></div>`;

    // Return the entire string of slides
    let element = slide1 + slide2 + slide3 + slide4 + slide5 + slide6 + slide7 + slide8 + slide9 + slide10;
    return element;
}


// Handle slide navigation
document.addEventListener('DOMContentLoaded', function ()  {
    const length_slides = 10; // Updated to match total slides
    let currSlide = 0;

    window.initializeSlides = function() {
        for(let j = 1; j < length_slides; j++){
            const slide = document.getElementById(`${j}`);
            if (slide) {
                slide.style.display = "none";
            }
        }
    }

    window.hideSlides = function() {
        for(let j = 0; j < length_slides; j++){
            const slide = document.getElementById(`${j}`);
            if (slide) {
                slide.style.display = "none";
            }
        }
    }

    window.nextSlide = function (){
        hideSlides();
        currSlide = (currSlide + 1) % length_slides;
        document.getElementById(`${currSlide}`).style.display = "block";
    }

    window.prevSlide = function (){
        hideSlides();
        currSlide = (currSlide + length_slides - 1) % length_slides;
        document.getElementById(`${currSlide}`).style.display = "block";
    }
});

export { createWrapElement, getGeminiResponse};
//export {getGeminiResponse};
