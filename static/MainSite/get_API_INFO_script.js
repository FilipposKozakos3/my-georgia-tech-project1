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
if (accessToken) {

    
    // Fetch the user's top tracks using the Spotify API with raw fetch
    fetch('https://api.spotify.com/v1/me/top/tracks?limit=' + trackLimit, {
        headers: {
            'Authorization': 'Bearer ' + accessToken
        }
    })
    .then(response => {
        // Check if response is ok
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status} --- message: ${response.message}`);
        }
        return response.json();
    })

    .then(data => {
        console.log(data);
        const tracks = data.items;
        let trackInfoHTML = '';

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
    })
    .catch(err => {
        console.error('Something went wrong!', err);
    });
} else {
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

// Optional: If needed, you can also reload the page to clear the hash after extracting the token
if (window.location.hash) {
    history.replaceState(null, null, redirectUri); // Clear the hash from the URL
}
