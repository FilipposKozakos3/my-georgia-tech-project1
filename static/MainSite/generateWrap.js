// Number of top tracks to fetch
const trackLimit = 3;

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
                    document.getElementById('trackInfo').innerHTML = createWrapElement(wrapData);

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



        

function createWrapElement(wrapData) {
    const tracks = wrapData.top_tracks.items;
    const artists = wrapData.top_artists.items;
    const userName = wrapData.user_profile.display_name;
    let slide1 = `<div class="slide"><h2> Hello ${userName}, welcome to your wrapped </h2> </div>`;
    let slide2 = `<div class="slide"><h2> Your Top Listened to Genre is ${artists[0].genres[0]} </h2> </div>`;
    let slide3 = `<div class="slide"><h2> Your Top 5 Listened to Genres are </h2> <p>${artists[0].genres[0]} <br> ${artists[1].genres[0]} <br> ${artists[2].genres[0]} </p> </div>`;
    let slide4 = `<div class="slide"><h2> Your Top Listened to Artist is ${artists[0].name} </h2> <img src="${artists[0].images[2].url}" alt="Image description" width="160" height="160" /> </div>`;
    let slide5 = `<div class="slide"><h2> Your Top Listened to Artists are </h2> <p>${artists[0].name} <br> <img src="${artists[0].images[2].url}" alt="Image description" width="160" height="160" /> <br> ${artists[1].name} <br> <img src="${artists[1].images[2].url}" alt="Image description" width="160" height="160" /> <br> ${artists[2].name} <br> <img src="${artists[2].images[2].url}" alt="Image description" width="160" height="160" /> </p> </div>`;
    let slide6 = `<div class="slide"><h2> Your Top Listened to song is ${tracks[0].name} </h2> <iframe src="https://open.spotify.com/embed/track/${tracks[0].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe></div>`;
    let slide7 = `<div class="slide"><h2> Your Top Listened to songs are</h2> <p> ${tracks[0].name}  <br>  <iframe src="https://open.spotify.com/embed/track/${tracks[0].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe> <br> ${tracks[1].name} <br> <iframe src="https://open.spotify.com/embed/track/${tracks[1].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe> <br> ${tracks[2].name} <iframe src="https://open.spotify.com/embed/track/${tracks[2].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe> </p> </div>`;
    let element = slide1 + slide2 + slide3 + slide4 + slide5 + slide6 + slide7;
    return element;
}