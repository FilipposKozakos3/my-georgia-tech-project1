// Number of top tracks to fetch
const trackLimit = 3;

// from createWrapElement.js we need to import createWrapElement since this is a module
import { createWrapElement } from './createWrapElement.js';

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
                    createWrapElement(wrapData).then(wrapHTML => {
                        document.getElementById('trackInfo').innerHTML = wrapHTML;
                        initializeSlides();
                    });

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
