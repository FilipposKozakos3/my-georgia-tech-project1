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


const params = new URLSearchParams(window.location.search);
const authCode = params.get('code');
if (authCode) {
    // Remove the 'code' parameter from the URL
    params.delete('code');

    // Replace the current URL with the new one (without the 'code' parameter)
    const newUrl = window.location.pathname + '?' + params.toString();
    window.history.replaceState({}, '', newUrl);
}
console.log("auth Code is ----------" + authCode);
if (authCode) {
    fetch('/save_tokens/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': '{{ csrf_token|safe }}',
        },
        body: JSON.stringify({ code: authCode })
    })
    .then(response => response.text())  // Get raw text response
    .then(text => {
        console.log('Raw response:', text);
        return JSON.parse(text);  // Parse JSON manually
    })
    .then(data => {
        console.log(data);
        location.reload();  // Refresh the page
    })
    .catch(err => console.error(err));
}

if(!authCode) {
    // If there's no auth code, redirect to Spotify's authorization page
    document.getElementById('loginBtn').addEventListener('click', function () {
        const authUrl = 'https://accounts.spotify.com/authorize' +
            '?response_type=code' +
            '&client_id=' + encodeURIComponent(clientId) +
            '&scope=' + encodeURIComponent(scopes.join(' ')) +
            '&redirect_uri=' + encodeURIComponent(redirectUri);
        window.location = authUrl;
    });
}
/*
// Get the access token from the URL after redirect
const params = getHashParams();
var accessToken = params.access_token;
console.log("Access Token:", accessToken);
if(accessToken) {
    fetch('/save_accessToken/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': '{{ csrf_token|safe }}'
        },
        body: JSON.stringify(accessToken)
    })
    .then(response => response.json())
    .then(data => {
        console.log(data)
        location.reload();  // Refresh the page once the fetch is complete
    })
    .catch(err => console.error(err));
}
*/
/*
if(!accessToken) {
    // If there's no access token, redirect to Spotify's authorization page
    document.getElementById('loginBtn').addEventListener('click', function () {
        const authUrl = 'https://accounts.spotify.com/authorize' +
            '?response_type=code' +
            '&client_id=' + encodeURIComponent(clientId) +
            '&scope=' + encodeURIComponent(scopes.join(' ')) +
            '&redirect_uri=' + encodeURIComponent(redirectUri);
        window.location = authUrl;
    });
}
*/

// Optional: If needed, you can also reload the page to clear the hash after extracting the token
if (window.location.hash) {
    history.replaceState(null, null, redirectUri); // Clear the hash from the URL
}


function redirectToAuthPage() {
    const authUrl = 'https://accounts.spotify.com/authorize' +
        '?response_type=code' +
        '&client_id=' + encodeURIComponent(clientId) +
        '&scope=' + encodeURIComponent(scopes.join(' ')) +
        '&redirect_uri=' + encodeURIComponent(redirectUri);
    window.location = authUrl;
}

if (!authCode) {
    document.getElementById('loginBtn').addEventListener('click', redirectToAuthPage);
}


