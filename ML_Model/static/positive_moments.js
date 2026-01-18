// document.addEventListener("DOMContentLoaded", () => {
//   const momentForm = document.getElementById("momentForm");
//   const momentsContainer = document.getElementById("momentsContainer");

//   let moments = JSON.parse(localStorage.getItem("moments")) || [];

//   function displayMoments() {
//     momentsContainer.innerHTML = "";
//     moments.forEach((moment, index) => {
//         const card = document.createElement("div");
//         card.classList.add("moment-card");
//         card.innerHTML = `
//             ${moment.image ? `<img src="${moment.image}" alt="Moment Image" class="moment-img">` : ""}
//             <div class="moment-header">
//                 <span class="emoji">${moment.emoji}</span>
//                 <h3 class="title">${moment.title}</h3>
//                 <p class="date">${moment.date}</p>
//             </div>
//             <p class="description">${moment.description}</p>
//             <div class="card-buttons">
       
//                 <button class="delete-btn" onclick="deleteMoment(${index})">Delete</button>
//             </div>
//         `;
//         momentsContainer.appendChild(card);
//     });
// }


//   function saveMoment(event) {
//       event.preventDefault();
//       const title = document.getElementById("title").value;
//       const date = document.getElementById("date").value;
//       const emoji = document.getElementById("emoji").value;
//       const description = document.getElementById("description").value;

//       const newMoment = { title, date, emoji, description };
//       moments.push(newMoment);
//       localStorage.setItem("moments", JSON.stringify(moments));
//       window.location.href = "/positive";
//   }


//   window.deleteMoment = (index) => {
//     const confirmDelete = confirm("Are you sure you want to delete this moment?");
//     if (confirmDelete) {
//         let moments = JSON.parse(localStorage.getItem("moments")) || [];
//         moments.splice(index, 1); // Remove the moment from the array
//         localStorage.setItem("moments", JSON.stringify(moments)); // Update localStorage
//         displayMoments(); // Refresh the displayed moments
//     }
// };


//   if (momentForm) {
//       momentForm.addEventListener("submit", saveMoment);
//   }

//   displayMoments();
// });
document.addEventListener("DOMContentLoaded", () => {
    const momentForm = document.getElementById("momentForm");
    const momentsContainer = document.getElementById("momentsContainer");
    const imageInput = document.getElementById("imageInput");

    let moments = JSON.parse(localStorage.getItem("moments")) || [];

    function displayMoments() {
        if (!momentsContainer) return; // Avoid errors if momentsContainer is not present
        momentsContainer.innerHTML = "";
        moments.forEach((moment, index) => {
            const card = document.createElement("div");
            card.classList.add("moment-card");
            card.innerHTML = `
                ${moment.image ? `<img src="${moment.image}" alt="Moment Image" class="moment-img">` : ""}
                <div class="moment-header">
                    <h3>${moment.emoji} ${moment.title}</h3>
                    <p class="date">${moment.date}</p>
                </div>
                <p class="desc">${moment.description}</p>
                <div class="card-buttons">
                  
                    <button class="delete-btn" onclick="deleteMoment(${index})">Delete</button>
                </div>
            `;
            momentsContainer.appendChild(card);
        });
    }

    function saveMoment(event) {
        event.preventDefault();
        const title = document.getElementById("title").value;
        const date = document.getElementById("date").value;
        const emoji = document.getElementById("emoji").value;
        const description = document.getElementById("description").value;

        let imageData = "";
        const file = imageInput?.files[0];
        if (file) {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                imageData = reader.result;
                saveToLocalStorage({ title, date, emoji, description, image: imageData });
            };
        } else {
            saveToLocalStorage({ title, date, emoji, description, image: null });
        }
    }

    function saveToLocalStorage(moment) {
        moments.push(moment);
        localStorage.setItem("moments", JSON.stringify(moments));
        window.location.href = "/positive";
    }

    window.editMoment = (index) => {
        localStorage.setItem("editIndex", index);
        localStorage.setItem("editMoment", JSON.stringify(moments[index]));
        window.location.href = "/add_positive";
    };

    window.deleteMoment = (index) => {
        const confirmDelete = confirm("Are you sure you want to delete this moment?");
        if (confirmDelete) {
            moments.splice(index, 1);
            localStorage.setItem("moments", JSON.stringify(moments));
            displayMoments();
        }
    };

    if (momentForm) {
        momentForm.addEventListener("submit", saveMoment);
    }

    displayMoments();
});
