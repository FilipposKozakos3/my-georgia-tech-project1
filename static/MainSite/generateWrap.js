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


// Number of top tracks to fetch
const trackLimit = 5;

// from createWrapElement.js we need to import createWrapElement since this is a module
import { createWrapElement } from './createWrapElement.js';



document.getElementById('GenerateBtn').addEventListener('click', async function () {  
    const selectedTimeRange = document.getElementById('timeRangeSelect').value;
    if (accessToken) {
        try {
            // Fetch user's top tracks
            const tracksResponse = await fetch(`https://api.spotify.com/v1/me/top/tracks?limit=${trackLimit}&time_range=${selectedTimeRange}`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });
            const topTracks = await tracksResponse.json();
            console.log(topTracks);

            const wrapData = {
                user_profile: null,
                top_artists: null,
                top_tracks: topTracks,
                generatedText: "",
            };

            // Fetch user's profile
            const profileResponse = await fetch('https://api.spotify.com/v1/me', {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });
            const userProfile = await profileResponse.json();
            console.log(userProfile);
            wrapData.user_profile = userProfile;

            // Fetch user's top artists
            const artistsResponse = await fetch(`https://api.spotify.com/v1/me/top/artists?limit=${trackLimit}&time_range=${selectedTimeRange}`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });
            const topArtists = await artistsResponse.json();
            wrapData.top_artists = topArtists;
            const tracks = wrapData.top_tracks.items;
            const artists = wrapData.top_artists.items;
            const userName = wrapData.user_profile.display_name;
            let totalMinutes = tracks.reduce((sum, track) => sum + track.duration_ms / 60000, 0).toFixed(2);
            
            const prompt = `Summarize this Spotify wrap data for user ${userName}: top genres are ${topArtists.items[0].genres[0]}, ${topArtists.items[1].genres[0]}, and ${topArtists.items[2].genres[0]}. 
            Top artist is ${topArtists.items[0].name}, top track is ${topTracks.items[0].name}, total listening time is ${totalMinutes} minutes.
            Additionally, provide a Gemini insight based on this data - what can you infer about this user?
            What are some interesting facts or trends you can identify?
            Is the user likely to enjoy a specific genre or artist? Why or why not?
            What are some recommendations you can provide based on this data?
            Output only plain text with no formatting, markdown, or HTML tags. 
            Keep the response under 1000 characters, but over 600.
            `;

            // Wait for the response from Gemini API
            const geminiText = await getGeminiResponse(prompt);
            wrapData.generatedText = geminiText;

            // Populate wrap
            createWrapElement(wrapData).then(wrapHTML => {
                document.getElementById('trackInfo').innerHTML = wrapHTML;
                initializeSlides();
            });

            // Save Wrap object to Django backend
            const saveResponse = await fetch('/save_wrap/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': '{{ csrf_token|safe }}'
                },
                body: JSON.stringify(wrapData)
            });
            const saveData = await saveResponse.json();
            console.log(saveData);

        } catch (err) {
            console.error(err);
        }
    }
});



async function generateWrap() {  
    const selectedTimeRange = document.getElementById('timeRangeSelect').value;
    if (accessToken) {
        try {
            // Fetch user's top tracks
            const tracksResponse = await fetch(`https://api.spotify.com/v1/me/top/tracks?limit=${trackLimit}&time_range=${selectedTimeRange}`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });
            const topTracks = await tracksResponse.json();
            console.log(topTracks);

            const wrapData = {
                user_profile: null,
                top_artists: null,
                top_tracks: topTracks,
                generatedText: "",
            };

            // Fetch user's profile
            const profileResponse = await fetch('https://api.spotify.com/v1/me', {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });
            const userProfile = await profileResponse.json();
            console.log(userProfile);
            wrapData.user_profile = userProfile;

            // Fetch user's top artists
            const artistsResponse = await fetch(`https://api.spotify.com/v1/me/top/artists?limit=${trackLimit}&time_range=${selectedTimeRange}`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });
            const topArtists = await artistsResponse.json();
            wrapData.top_artists = topArtists;
            const tracks = wrapData.top_tracks.items;
            const artists = wrapData.top_artists.items;
            const userName = wrapData.user_profile.display_name;
            let totalMinutes = tracks.reduce((sum, track) => sum + track.duration_ms / 60000, 0).toFixed(2);
            
            const prompt = `Summarize this Spotify wrap data for user ${userName}: top genres are ${topArtists.items[0].genres[0]}, ${topArtists.items[1].genres[0]}, and ${topArtists.items[2].genres[0]}. 
            Top artist is ${topArtists.items[0].name}, top track is ${topTracks.items[0].name}, total listening time is ${totalMinutes} minutes.
            Additionally, provide a Gemini insight based on this data - what can you infer about this user?
            What are some interesting facts or trends you can identify?
            Is the user likely to enjoy a specific genre or artist? Why or why not?
            What are some recommendations you can provide based on this data?
            Output only plain text with no formatting, markdown, or HTML tags. 
            Keep the response under 1000 characters, but over 600.
            `;

            // Wait for the response from Gemini API
            const geminiText = await getGeminiResponse(prompt);
            wrapData.generatedText = geminiText;

            // Populate wrap
            createWrapElement(wrapData).then(wrapHTML => {
                document.getElementById('trackInfo').innerHTML = wrapHTML;
                initializeSlides();
            });

            // Save Wrap object to Django backend
            const saveResponse = await fetch('/save_wrap/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': '{{ csrf_token|safe }}'
                },
                body: JSON.stringify(wrapData)
            });
            const saveData = await saveResponse.json();
            console.log(saveData);

        } catch (err) {
            console.error(err);
        }
    }
};



export {getGeminiResponse};