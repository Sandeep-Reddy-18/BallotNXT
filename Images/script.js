const target = document.getElementById("welcome-text");
let text = "";
let index = 0;

function typeWriter() {
  if (index < text.length) {
    target.textContent += text.charAt(index);
    index++;
    setTimeout(typeWriter, 100); // typing speed
  }
}

function changeText(newText) {
  text = newText;
  index = 0;
  target.textContent = "";
  typeWriter();
}

// Default welcome on load
window.onload = () => {
  changeText("Welcome, Admin!");
};

const closeBtn = document.getElementById("close_btn");
const sidebar = document.querySelector("aside");

closeBtn.addEventListener("click", () => {
  sidebar.classList.remove("show");

  sidebar.classList.add("moveleft")
});


document.getElementById("open_btn")?.addEventListener("click", () => {
  sidebar.classList.add("show");
});



function sliding() {
  const sidebar = document.querySelector('.sidebar');
  sidebar.classList.add('expanded');
  
}

document.getElementById("close_btn").addEventListener("click", () => {
  const sidebar = document.querySelector('.sidebar');
  sidebar.classList.remove('expanded');
  sidebar.classList.remove('move')
});

function sliding2() {
  document.getElementsByTagName("aside")[0].style = "left:0px"
  const sidebar = document.querySelector('.sidebar');
  sidebar.classList.add('move'); 
}



function closing() {
   sidebar.classList.remove('move');
}

function boothOfficers() {
  document.getElementsByClassName("officer-cards")[0].style = "display:flex";
  document.getElementsByClassName("cards")[0].style = "display:none";
  document.getElementsByClassName("progress")[0].style = "display:none"
  document.getElementsByClassName("table-container")[0].style = "display:none";
  document.getElementsByClassName("alert-grid")[0].style = "display : none"
  
}

function dashBoard() {
  document.getElementsByClassName("cards")[0].style = "display:grid";
  document.getElementsByClassName("progress")[0].style = "display:grid";
  document.getElementsByClassName("officer-cards")[0].style = "display:none"
  document.getElementsByClassName("table-container")[0].style = "display:none";
  document.getElementsByClassName("alert-grid")[0].style = "display : none"
  document.getElementsByClassName("header")[0].style = "z-index:0"
}

function addOfficer() {
  document.getElementsByClassName("booth-register")[0].style = "display:flex";
  document.getElementsByClassName("header")[0].style = "z-index:0"

}

function addVolunteer() {
  document.getElementsByClassName("volunteer-register")[0].style = "display:flex";
  document.getElementsByClassName("header")[0].style = "z-index:0"

}

function closeBoothReg() {
  document.getElementsByClassName("booth-register")[0].style = "display:none";
  document.getElementsByClassName("header")[0].style = "z-index:10"
}

function volunteers() {
  document.getElementsByClassName("cards")[0].style = "display:none"
  document.getElementsByClassName("progress")[0].style = "display:none"
  document.getElementsByClassName("officer-cards")[0].style = "display:none"
  document.getElementsByClassName("table-container")[0].style = "display:block";
  document.getElementsByClassName("alert-grid")[0].style = "display : none"


}

function registerOfficer(event) {
  event.preventDefault();

  // Get values from form fields
  const name = document.getElementById("officerName").value;
  const mobile = document.getElementById("mobile").value;
  const boothId = document.getElementById("boothId").value;
  const photoURL = document.getElementById("photourl").value;

  // Create officer card container
  const officer_card = document.createElement("div");
  officer_card.setAttribute("class", "officer-card");

  // Officer image
  const officer_image = document.createElement("img");
  officer_image.setAttribute("src", photoURL);
  officer_image.setAttribute("class", "officer-image");
  officer_image.setAttribute("alt", name);

  // Officer name short label
  const officer_name = document.createElement("div");
  officer_name.setAttribute("class", "officer-name");
  officer_name.innerText = name;

  // Officer details section
  const officer_details = document.createElement("div");
  officer_details.setAttribute("class", "officer-details");

  const h3 = document.createElement("h3");
  h3.innerText = name;

  const p_id = document.createElement("p");
  p_id.innerHTML = `<span class="highlight">Officer ID:</span> <span class="value">${boothId}</span>`;

  const p_mobile = document.createElement("p");
  p_mobile.innerHTML = `<span class="highlight">Contact:</span> <span class="value">${mobile}</span>`;

  const p_booth = document.createElement("p");
  p_booth.innerHTML = `<span class="highlight">Location:</span> <span class="value">Booth ${boothId}</span>`;

  // Append details to officer details section
  officer_details.appendChild(h3);
  officer_details.appendChild(p_id);
  officer_details.appendChild(p_mobile);
  officer_details.appendChild(p_booth);

  // Append all parts to card
  officer_card.appendChild(officer_image);
  officer_card.appendChild(officer_name);
  officer_card.appendChild(officer_details);

  // Append card to page
  document.getElementsByClassName("officer-cards")[0].appendChild(officer_card);

  // Reset the form
  document.getElementById("boothOfficerForm").reset();

  // Close the registration popup
  closeBoothReg();
}


function registerVolunteer(event) {
  event.preventDefault();

  // Create the volunteer card container
  var volunteer_card = document.createElement("div");
  volunteer_card.setAttribute("class", "volunteer-officer"); // Match your current design

  // Get values from the form
  var name = document.getElementById("volName").value;
  var volunteerId = document.getElementById("volunteerId").value;
  var contact = document.getElementById("contact").value;
  var area = document.getElementById("area").value;
  var joiningDate = document.getElementById("joiningDate").value;

  // Name heading
  var h3 = document.createElement("h3");
  h3.innerText = name;
  volunteer_card.appendChild(h3);

  // Create each detail paragraph
  var p1 = document.createElement("p");
  p1.innerHTML = `<span class="highlight">Volunteer ID:</span> <span class="value">${volunteerId}</span>`;
  volunteer_card.appendChild(p1);

  var p2 = document.createElement("p");
  p2.innerHTML = `<span class="highlight">Contact:</span> <span class="value">${contact}</span>`;
  volunteer_card.appendChild(p2);

  var p3 = document.createElement("p");
  p3.innerHTML = `<span class="highlight">Area Assigned:</span> <span class="value">${area}</span>`;
  volunteer_card.appendChild(p3);

  var p5 = document.createElement("p");
  p5.innerHTML = `<span class="highlight">Registered Voters:</span> <span class="value">0</span>`;
  volunteer_card.appendChild(p5);

  var p4 = document.createElement("p");
  p4.innerHTML = `<span class="highlight">Joining Date:</span> <span class="value">${joiningDate}</span>`;
  volunteer_card.appendChild(p4);

  // Append the card to the volunteer cards container
  document.getElementsByClassName("volunteer-cards")[0].appendChild(volunteer_card);

  // Reset the form and close the popup
  document.getElementById("volunteerForm").reset();
  closeVolunteerReg();
}



function fraudAlerts() {
  document.getElementsByClassName("alert-grid")[0].style = "display : flex"
  document.getElementsByClassName("cards")[0].style = "display:none"
  document.getElementsByClassName("progress")[0].style = "display:none"
  document.getElementsByClassName("officer-cards")[0].style = "display:none"
  document.getElementsByClassName("table-container")[0].style = "display:none";
  
}


  function closeVolunteerReg() {
    document.querySelector('.volunteer-register').style.display = 'none';
  }

 

