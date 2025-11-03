// const username = "john-smilga";
// const url = `https://api.github.com/users/${username}/repos?per_page=100`;

// axios.get(url)
//     .then(response => {
//         const repos = response.data;

//         // Count each language usage
//         const languageCount = {};
//         repos.forEach(repo => {
//             const lang = repo.language || "Unknown";
//             languageCount[lang] = (languageCount[lang] || 0) + 1;
//         });

//         // Calculate percentages
//         const total = Object.values(languageCount).reduce((a, b) => a + b, 0);
//         const languagePercent = {};
//         for (const [lang, count] of Object.entries(languageCount)) {
//             languagePercent[lang] = ((count / total) * 100).toFixed(1);
//         }

//         // Display progress bars
//         const container = document.getElementById("language-container");
//         container.innerHTML = ""; // clear previous
//         for (const [lang, percent] of Object.entries(languagePercent)) {
//             const div = document.createElement("div");
//             div.classList.add("language");
//             div.innerHTML = `
//           <div class="language-name">${lang} (${percent}%)</div>
//           <div class="progress-bar-container">
//             <div class="progress-bar" style="width: ${percent}%; background-color: ${getColor(lang)};">
//             </div>
//           </div>
//         `;
//             container.appendChild(div);
//         }
//     })
//     .catch(err => console.error("Error fetching data:", err));

// // Optional: choose color based on language
// function getColor(lang) {
//     const colors = {
//         JavaScript: "#f1e05a",
//         HTML: "#e34c26",
//         CSS: "#563d7c",
//         TypeScript: "#3178c6",
//         Python: "#3572A5",
//         Unknown: "#ccc"
//     };
//     return colors[lang] || "#3498db";
// }




// Search User
const search = document.querySelector('.search-bar');
const searchUser = document.querySelector('#search-user');
const searchBtn = document.querySelector('#search-btn');
const repoNumber = document.querySelector('#repo-number');
const followerNumber = document.querySelector('#follower-number');
const followingNumber = document.querySelector('#following-number');
const gistNumber = document.querySelector('#gist-number');
const logoutBtn = document.querySelector('#Logout');
const accountName = document.querySelector('#account-name');

searchBtn.addEventListener('click', (e) => {
    e.preventDefault();

    const searchValue = searchUser.value;
    if (searchValue) {
        fetchGithubUser(searchValue);
    }
    else {
        alert('Please Enter User Name');
    }
})

function fetchGithubUser(username) {
    const userUrl = `https://api.github.com/users/${username}`;
    const reposUrl = `https://api.github.com/users/${username}/repos?per_page=1000`;
    const followerUrl = `https://api.github.com/users/${username}/followers`;
    // Show loading text
    document.getElementById('languages').innerHTML = '<h2>Loading...</h2>';
    document.getElementById('most-popular').innerHTML = '';
    document.getElementById('stars-per-language').innerHTML = '';
    document.getElementById('most-forked').innerHTML = '';


    axios
        .get(followerUrl)
        .then((response) => {
            const userFollowerData = response.data;

            userFollowerInfo(userFollowerData);
        })
        .catch((err) => console.error('Error fetching data:', err));


    axios
        .get(userUrl)
        .then((response) => {
            const userData = response.data;
            numbers(userData);
            userInfo(userData);
        })
        .catch((err) => console.error('Error fetching data:', err));

    axios
        .get(reposUrl)
        .then((response) => {
            const repos = response.data;
            console.log(repos.length);

            // ✅ Clear old data before appending new
            document.getElementById('languages').innerHTML = '<h2>Languages</h2>';
            document.getElementById('most-popular').innerHTML = '<h2>Most Popular (Stars)</h2>';
            document.getElementById('stars-per-language').innerHTML = '<h2>Stars per Language</h2>';
            document.getElementById('most-forked').innerHTML = '<h2>Most Forked</h2>';

            // ===== 1️⃣ Languages =====
            const languageCount = {};
            repos.forEach((repo) => {
                const lang = repo.language || 'Unknown';
                languageCount[lang] = (languageCount[lang] || 0) + 1;
            });

            const totalLangs = Object.values(languageCount).reduce(
                (a, b) => a + b,
                0
            );
            for (const [lang, count] of Object.entries(languageCount)) {
                const percent = ((count / totalLangs) * 100).toFixed(1);
                createBar('languages', lang, percent, getColor(lang));
            }

            // ===== 2️⃣ Most Popular (Stars) =====
            const topStars = repos
                .sort((a, b) => b.stargazers_count - a.stargazers_count)
                .slice(0, 5);
            const maxStars = topStars[0]?.stargazers_count || 1;
            topStars.forEach((repo) => {
                const percent = ((repo.stargazers_count / maxStars) * 100).toFixed(
                    1
                );
                createBar(
                    'most-popular',
                    repo.name,
                    percent,
                    '#00b894',
                    repo.stargazers_count
                );
            });

            // ===== 3️⃣ Stars per Language =====
            const starsPerLang = {};
            repos.forEach((repo) => {
                const lang = repo.language || 'Unknown';
                starsPerLang[lang] =
                    (starsPerLang[lang] || 0) + repo.stargazers_count;
            });
            const maxLangStars = Math.max(...Object.values(starsPerLang));
            for (const [lang, stars] of Object.entries(starsPerLang)) {
                const percent = ((stars / maxLangStars) * 100).toFixed(1);
                createBar(
                    'stars-per-language',
                    lang,
                    percent,
                    getColor(lang),
                    stars
                );
            }

            // ===== 4️⃣ Most Forked =====
            const topForked = repos
                .sort((a, b) => b.forks_count - a.forks_count)
                .slice(0, 5);
            const maxForks = topForked[0]?.forks_count || 1;
            topForked.forEach((repo) => {
                const percent = ((repo.forks_count / maxForks) * 100).toFixed(1);
                createBar(
                    'most-forked',
                    repo.name,
                    percent,
                    '#0984e3',
                    repo.forks_count
                );
            });
        })
        .catch((err) => console.error('Error fetching data:', err));
}


// Utility to create bars
function createBar(containerId, label, percent, color, count = null) {
    const container = document.getElementById(containerId);
    const div = document.createElement('div');
    div.classList.add('repo');
    div.innerHTML = `
        <div>${label} ${count ? '(' + count + ')' : ''} ${percent}%</div>
        <div class="progress-bar-container">
          <div class="progress-bar" style="width:${percent}%; background:${color};"></div>
        </div>
      `;
    container.appendChild(div);
}


// Repos Count
function numbers(userData) {
    followerNumber.innerHTML = `${userData.followers}`;
    followingNumber.innerHTML = `${userData.following}`;
    gistNumber.innerHTML = `${userData.public_gists}`;
    repoNumber.innerHTML = `${userData.public_repos}`;
}


function userInfo(userData) {
    const userName = document.querySelector('.user-name');
    const userMail = document.querySelector('.user-email');
    const userAvatar = document.querySelector('#user-avatar');
    const userBio = document.querySelector('.bio');
    const userCompany = document.querySelector('#company');
    const userLocation = document.querySelector('#location');
    const userBlog = document.querySelector('#blog');
    const userBlogUrl = document.querySelector('#blog-url');



    userName.innerHTML = `${userData.name}`;
    userMail.innerHTML = `@${userData.login}`;
    userAvatar.src = `${userData.avatar_url}`;
    if (userData.company) {
        userCompany.innerHTML = `${userData.company}`;
    }
    else {
        userCompany.innerHTML = '';
    }

    if (userData.location) {
        userLocation.innerHTML = `${userData.location}`;
    }
    else {
        userLocation.innerHTML = '';
    }

    if (userData.bio) {
        userBio.innerHTML = `${userData.bio}`;
    }
    else {
        userBio.innerHTML = '';
    }
    userBlog.innerHTML = `${userData.blog}`;
    userBlogUrl.href = `https://${userData.blog}`;

}


function userFollowerInfo(userFollowerData) {
    const container = document.querySelector('.follower-info');
    container.innerHTML = '';

    userFollowerData.forEach((follower) => {
        const div = document.createElement('div');
        div.className = 'profile-follower';

        div.innerHTML = `
        <img
                src="${follower.avatar_url}"
                alt=""
              />
              <div class="follwer-info">
                <h4>${follower.login}</h4>
                <a href="${follower.url}" class="follower-link"
                  ><p>${follower.url}</p></a
                >
              </div>
        
        `;

        container.appendChild(div);
    })
}


window.addEventListener('DOMContentLoaded', () => {
    fetchGithubUser('john-smilga'); // default user
});

function getColor(lang) {
    const colors = {
        JavaScript: '#f1e05a',
        HTML: '#e34c26',
        CSS: '#563d7c',
        TypeScript: '#3178c6',
        Python: '#3572A5',
        SCSS: '#c6538c',
        Unknown: '#ccc',
    };
    return colors[lang] || '#74b9ff';
}

if (!localStorage.getItem('isLoggedIn')) {
    window.location.href = 'login.html';
}

const username = localStorage.getItem('loggedInUser');

document.addEventListener('DOMContentLoaded', () => {
    if (accountName && username) {
        accountName.textContent = username;
    }
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('loggedInUser');
    window.location.href = 'login.html';
})