
function createWrapElement(wrapData) {
    console.log("Reached the function");
    const tracks = wrapData.top_tracks.items;
    const artists = wrapData.top_artists.items;
    const userName = wrapData.user_profile.display_name;

    document.getElementById("nextSlide").style.display= "inline-block";
    document.getElementById("prevSlide").style.display= "inline-block";


    // Calculate total listening time in minutes
    let totalMinutes = tracks.reduce((sum, track) => sum + track.duration_ms / 60000, 0).toFixed(2);

    let slide1 = `<div class="slide" id="0"><h2> Hello ${userName}, welcome to your wrapped </h2> </div>`;
    let slide2 = `<div class="slide" id="1"><h2> Your Top Listened to Genre is ${artists[0].genres[0]} </h2> </div>`;
    let slide3 = `<div class="slide" id="2"><h2> Your Top 5 Listened to Genres are </h2> <p>${artists[0].genres[0]} <br> ${artists[1].genres[0]} <br> ${artists[2].genres[0]} </p> </div>`;
    let slide4 = `<div class="slide" id="3"><h2> Your Top Listened to Artist is ${artists[0].name} </h2> <img src="${artists[0].images[2].url}" alt="Image description" width="160" height="160" /> </div>`;
    let slide5 = `<div class="slide" id="4"><h2> Your Top Listened to Artists are </h2> <p>${artists[0].name} <br> <img src="${artists[0].images[2].url}" alt="Image description" width="160" height="160" /> <br> ${artists[1].name} <br> <img src="${artists[1].images[2].url}" alt="Image description" width="160" height="160" /> <br> ${artists[2].name} <br> <img src="${artists[2].images[2].url}" alt="Image description" width="160" height="160" /> </p> </div>`;
    let slide6 = `<div class="slide" id="5"><h2> Your Top Listened to song is ${tracks[0].name} </h2> <iframe src="https://open.spotify.com/embed/track/${tracks[0].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe></div>`;
    let slide7 = `<div class="slide" id="6"><h2> Your Top Listened to songs are</h2> <p> ${tracks[0].name}  <br>  <iframe src="https://open.spotify.com/embed/track/${tracks[0].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe> <br> ${tracks[1].name} <br> <iframe src="https://open.spotify.com/embed/track/${tracks[1].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe> <br> ${tracks[2].name} <iframe src="https://open.spotify.com/embed/track/${tracks[2].id}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe> </p> </div>`;

    // base user story #1
    let slide8 = `<div class="slide" id="7"><h2>You Listened to ${artists.length} Unique Artists This Year!</h2></div>`;
    let slide9 = `<div class="slide" id="8"><h2>The Total Length of your top tracks is ${totalMinutes} Minutes!</h2></div>`;

    let element = slide1 + slide2 + slide3 + slide4 + slide5 + slide6 + slide7 + slide8 + slide9;
    return element;
}


// Handle slide navigation
document.addEventListener('DOMContentLoaded', function ()  {
    // Change as needed
    const length_slides = 9;
    var currSlide = 0;

    window.initializeSlides = function() {
        for(let j = 1; j<length_slides; j++){
            const slide = document.getElementById(`${j}`);
            if (slide) {
                slide.style.display = "none";
            }
        }
    }

    window.hideSlides = function() {
        for(let j = 0; j<length_slides; j++){
            const slide = document.getElementById(`${j}`);
            if (slide) {
                slide.style.display = "none";
            }
        }
    }

    window.nextSlide = function (){
        hideSlides();

        currSlide = (currSlide + 1) % length_slides;

        document.getElementById(
            `${currSlide}`,
        ).style.display = "block";
    }

    window.prevSlide = function (){
        hideSlides();

        currSlide = (currSlide + length_slides - 1) % length_slides;

        document.getElementById(
            `${currSlide}`,
        ).style.display = "block";
    }
});


