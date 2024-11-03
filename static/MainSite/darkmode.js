// get the current theme from local storage
let darkmode = localStorage.getItem('darkmode');

// button
const themeSwitch = document.getElementById('theme-switch');

// define the enableDarkMode function
const enableDarkMode = () => {
    document.body.classList.add('darkmode');
    localStorage.setItem('darkmode', 'active');
}

// define the disableDarkMode function
const disableDarkMode = () => {
    document.body.classList.remove('darkmode');
    localStorage.setItem('darkmode', null);
}

if (darkmode === 'active') enableDarkMode();

// when the button is clicked
themeSwitch.addEventListener("click", () => {
    darkmode = localStorage.getItem('darkmode'); // update the darkmode variable with whatever is stored in the localStorage at this moment
    darkmode !== "active" ? enableDarkMode() : disableDarkMode(); // and then we use this variable to check if the darkmode is active or not
});