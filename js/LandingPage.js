const navLinks = document.querySelectorAll("nav ul li a");
const navIndicator = document.getElementById("navIndicator");

function moveIndicator(index) {
    const link = navLinks[index];
    const linkWidth = link.offsetWidth;
    const linkLeft = link.offsetLeft;
    navIndicator.style.width = linkWidth + "px";
    navIndicator.style.transform = `translateX(${linkLeft}px)`;
    navLinks.forEach(l => l.classList.remove("text-white"));
    navLinks.forEach(l => l.classList.add("text-light-blue"));
    link.classList.remove("text-light-blue")
    link.classList.add("text-white");
}

navLinks.forEach((link, index) => {
    link.addEventListener("click", e => {
        e.preventDefault();
        moveIndicator(index);
    });
});

window.addEventListener("load", () => moveIndicator(0));

const faqBubble = document.getElementById("faqBubble");
let isDragging = false, offsetX, offsetY;

faqBubble.addEventListener("mousedown", (e) => {
    isDragging = true;
    offsetX = e.clientX - faqBubble.offsetLeft;
    offsetY = e.clientY - faqBubble.offsetTop;
    faqBubble.style.cursor = "grabbing";
});

document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    faqBubble.style.left = (e.clientX - offsetX) + "px";
    faqBubble.style.top = (e.clientY - offsetY) + "px";
    faqBubble.style.right = "auto";
});

document.addEventListener("mouseup", () => {
    isDragging = false;
    faqBubble.style.cursor = "grab";
});