// Replace these with your client ID and redirect URI
//const clientId = '8c5780459ddc4881a0915396085ce0b8'; // REMOVE THIS BEFORE PUSHING TO PUBLIC REPO
const clientId = 'cb674e12b17446e48403ead881e48763'; //Client ID made by Rit to work 
const redirectUri = 'http://localhost:8000/link'; // e.g., http://localhost:8000/

// Scopes allow you to request specific data from the user
const scopes = [
    'user-top-read',
    'user-read-private',
    'user-read-email',
];

// Number of top tracks to fetch
const trackLimit = 3;


// Helper function to get the hash parameters from the URL
function getHashParams() {
    const hash = window.location.hash.substring(1);
    const params = {};
    const regex = /([^&;=]+)=?([^&;]*)/g;
    let e;
    while (e = regex.exec(hash)) {
        params[e[1]] = decodeURIComponent(e[2]);
    }
    return params;
}

// Get the access token from the URL after redirect
const params = getHashParams();
const accessToken = params.access_token;
console.log("Access Token:", accessToken);


document.getElementById('GenerateBtn').addEventListener('click', function () {
    if (accessToken) {
        // Fetch user's top tracks
        fetch('https://api.spotify.com/v1/me/top/tracks?limit=' + trackLimit, {
            headers: {
                'Authorization': 'Bearer ' + accessToken
            }
        })
        .then(response => response.json())
        .then(data => {
            console.log(data);
            

            // Create new Wrap object
            const wrapData = {
                user_profile: null,
                top_artists: null,
                top_tracks: data
            };

            // Fetch user's profile
            fetch('https://api.spotify.com/v1/me', {
                headers: {
                    'Authorization': 'Bearer ' + accessToken
                }
            })
            .then(response => response.json())
            .then(data => {
                console.log(data);
                wrapData.user_profile = data;

                // Fetch user's top artists
                fetch('https://api.spotify.com/v1/me/top/artists?limit=' + trackLimit, {
                    headers: {
                        'Authorization': 'Bearer ' + accessToken
                    }
                })
                .then(response => response.json())
                .then(data => {
                    console.log(data);
                    wrapData.top_artists = data;
                    console.log(wrapData);

                    /* populate wrap */
                    const tracks = wrapData.top_tracks.items;
                    const artists = wrapData.top_artists.items;
                    const userName = wrapData.user_profile.display_name;
                    let slide1 = `<div class="slide"><h2> Hello ${userName}, welcome to your wrapped </h2> </div>`;
                    let slide2 = `<div class="slide"><h2> Your Top Listened to Genre is ${artists[0].genres[0]} </h2> </div>`;
                    let slide3 = `<div class="slide"><h2> Your Top 5 Listened to Genres are ${artists[0].genres[0]} </h2> </div>`;
                    let slide4 = `<div class="slide"><h2> Your Top Listened to Artist is ${artists[0].name} </h2> </div>`;
                    let slide5 = `<div class="slide"><h2> Your Top Listened to Artists are ${artists[0].name}, ${artists[1].name}, ${artists[2].name},  </h2> </div>`;
                    let slide6 = `<div class="slide"><h2> Your Top Listened to song is ${tracks[0].name} </h2> <iframe src="https://open.spotify.com/embed/track/${tracks[0].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe></div>`;
                    let slide7 = `<div class="slide"><h2> Your Top Listened to songs are ${tracks[0].name} ${tracks[1].name} ${tracks[2].name} </h2> </div>`;
                    let element = slide1 + slide2 + slide3 + slide4 + slide5 + slide6 + slide7;
                    document.getElementById('trackInfo').innerHTML = element;
                    /*
                    if (tracks.length > 0) {
                        tracks.forEach(track => {
                            trackInfoHTML += `
                                <div class="track">
                                    <h2>${track.name}</h2>
                                    <p>by ${track.artists.map(artist => artist.name).join(', ')}</p>
                                    <iframe src="https://open.spotify.com/embed/track/${track.id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe>
                                </div>
                                <br>`;
                        });

                        document.getElementById('trackInfo').innerHTML = trackInfoHTML;
                    }
                    */

                    // Save Wrap object to Django backend
                    fetch('/save_wrap/', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRFToken': '{{ csrf_token|safe }}'
                        },
                        body: JSON.stringify(wrapData)
                    })
                    .then(response => response.json())
                    .then(data => console.log(data))
                    .catch(err => console.error(err));
                })
                .catch(err => console.error(err));
            })
            .catch(err => console.error(err));
        })
        .catch(err => console.error(err));
    }
});


if(!accessToken) {
    // If there's no access token, redirect to Spotify's authorization page
    document.getElementById('loginBtn').addEventListener('click', function () {
        const authUrl = 'https://accounts.spotify.com/authorize' +
            '?response_type=token' +
            '&client_id=' + encodeURIComponent(clientId) +
            '&scope=' + encodeURIComponent(scopes.join(' ')) +
            '&redirect_uri=' + encodeURIComponent(redirectUri);
        window.location = authUrl;
    });
}


    // Make a GET request to the server to retrieve user wraps
    fetch('/get_wrap/')  // Make sure the URL matches the one in your urls.py
        .then(response => response.json())  // Parse the JSON response
        .then(data => {
            console.log(data);  // Log the data to inspect it
        })
        .catch(error => {
            console.error('Error fetching wraps:', error);
        });
        

// Optional: If needed, you can also reload the page to clear the hash after extracting the token
if (window.location.hash) {
    history.replaceState(null, null, redirectUri); // Clear the hash from the URL
}
