let score = 0;
let totalQ = 0;
let streak = 0;
let attemptCounter;
let correctInterval;
let highernote;
let lowernote;
let higherNoteGroup;
let lowerNoteGroup;
const minstep = 0;
const maxstep = 8;
const intervalNames = ["", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
const staffNotes = ["E4", "F4", "G4", "A4", "B4","C5", "D5", "E5", "F5"];
audioEngine.preloadNotes(staffNotes)
    .catch(error => console.error("Failed to preload piano samples:", error));
const speakerButton = document.getElementById("speakerButton");




const svg = document.querySelector("svg");

const clefGlyph = document.createElementNS("http://www.w3.org/2000/svg", "text");
clefGlyph.setAttribute("x", 30);
clefGlyph.setAttribute("y", 70);
clefGlyph.setAttribute("font-family", "Bravura");
clefGlyph.setAttribute("font-size", 40);
clefGlyph.setAttribute("class", "clef-glyph");
svg.appendChild(clefGlyph);
clefGlyph.textContent = "\uE050";


const intervalButtons = document.querySelectorAll(".interval");
intervalButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        if (parseInt(button.dataset.interval) === correctInterval){
            flash("flash-correct");
            score = score + 1;
            streak = streak + 1;
            totalQ = totalQ + 1;
            higherNoteGroup.classList.add("pop-correct");
            lowerNoteGroup.classList.add("pop-correct");
            setTimeout(function() {
                higherNoteGroup.classList.remove("pop-correct");
                lowerNoteGroup.classList.remove("pop-correct");
                newQuestion();
            }, 300);
        }
        else {
            flash("flash-wrong");
            attemptCounter += 1;
            if (attemptCounter ===3) {
                streak = 0;
                totalQ += 1;
                higherNoteGroup.classList.add("pop-wrong");
                lowerNoteGroup.classList.add("pop-wrong");
                setTimeout(function() {
                    higherNoteGroup.classList.remove("pop-wrong");
                    lowerNoteGroup.classList.remove("pop-wrong");
                    newQuestion();
                }, 300);
            }
        }
        updateScoreDisplay();
    });
});

function newInterval(maxIntervalSteps) {
    const stepsApart = Math.floor(Math.random() * maxIntervalSteps) + 1;
    return stepsApart;
}

function newStartingStep(stepsApart) {
    const startingNoteRange = 8 - stepsApart;
    const startingNote = Math.floor(Math.random() * startingNoteRange);
    return startingNote;
}

function drawInterval (startingStep, stepsApart) {
    higherNoteGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    higherNoteGroup.setAttribute("class", "note-group");
    svg.appendChild(higherNoteGroup);

    
    lowerNoteGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    lowerNoteGroup.setAttribute("class", "note-group");
    svg.appendChild(lowerNoteGroup);

    highernote = document.createElementNS("http://www.w3.org/2000/svg", "text");
    highernote.setAttribute("x", 170);
    highernote.setAttribute("font-family", "Bravura");
    highernote.setAttribute("font-size", 38);
    highernote.setAttribute("class", "note-head");
    higherNoteGroup.appendChild(highernote);
    highernote.textContent="\uE0A2";
    highernote.setAttribute ("y", stepsToY(startingStep + stepsApart));
    
    lowernote = document.createElementNS("http://www.w3.org/2000/svg", "text");
    lowernote.setAttribute("x", 130);
    lowernote.setAttribute("font-family", "Bravura");
    lowernote.setAttribute("font-size", 38);
    lowernote.setAttribute("class", "note-head");
    lowerNoteGroup.appendChild(lowernote);
    lowernote.textContent="\uE0A2";
    lowernote.setAttribute  ("y" , stepsToY(startingStep)); 
}

async function newQuestion(){
    attemptCounter = 0;
    const notes = document.querySelectorAll(".note-head");
    notes.forEach(function(note) {
        note.remove();
    });
    const maxInterval = parseInt(document.getElementById("rangeTo").value);
    const interval = newInterval(maxInterval);
    correctInterval = interval + 1;
    const startingStep = newStartingStep(interval);
    const lowerPitch = staffNotes[startingStep];
    const higherPitch = staffNotes[startingStep + interval];
    drawInterval(startingStep, interval);
    audioEngine.playNote(lowerPitch);
    await new Promise(resolve => setTimeout(resolve, 800));
    audioEngine.playNote(higherPitch);
}



function stepsToY(steps){
    const bottomLineY = 80;
    const halfSpacing = 5;
    return bottomLineY - (halfSpacing*steps);
}

const toSlider = document.getElementById("rangeTo");

function updateRangeLabels() {
    const toValue = parseInt(toSlider.value);
    const intervalName = intervalNames[toValue];

    document.getElementById("rangeToLabel").textContent = intervalName;
}

toSlider.addEventListener("input", function(){
    updateRangeLabels();
    updateSliderFill();
});


function updateSliderFill() {
    const toSlider = document.getElementById("rangeTo");
    const toPercent = (parseInt(toSlider.value-1) / 6) * 100;
    const fill = document.querySelector(".slider-fill");
    fill.style.width = (toPercent + "%");
}


function updateScoreDisplay() {
    const accuracy = totalQ === 0 ? 0 : parseInt(score/totalQ * 100);
    document.getElementById("scoreDisplay").textContent = "Score: " + score + " | Streak: " + streak + " | Accuracy: " + accuracy + "%";
}


function flash(className) {
    document.body.classList.add(className);
    setTimeout(function() {
        document.body.classList.remove(className);
    }, 300);
}

speakerButton.addEventListener("click", async () => {
    const muteStatus = await audioEngine.toggleMute();

    const speakerIcon = speakerButton.querySelector(".speaker-icon");

    speakerIcon.classList.toggle("muted", muteStatus);
    speakerIcon.classList.toggle("unmuted", !muteStatus);

    if (muteStatus) {
        speakerButton.setAttribute("aria-label", "Unmute sound");
    } else {
        speakerButton.setAttribute("aria-label", "Mute sound");
    }
});


newQuestion();
updateSliderFill();