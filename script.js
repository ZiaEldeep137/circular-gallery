const images = [
  {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80",
    thumb: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=200&q=80",
    alt: "Mountain landscape",
    caption: "Mountains over the lake"
  },
  {
    src: "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=900&q=80",
    thumb: "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=200&q=80",
    alt: "City at night",
    caption: "City lights at night"
  },
  {
    src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900&q=80",
    thumb: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=200&q=80",
    alt: "Forest landscape",
    caption: "Into the green forest"
  }
];

const mainImage = document.getElementById("mainImage");
const caption = document.getElementById("caption");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const thumbsWrap = document.getElementById("thumbs");
let current = 0;
const thumbs = [];

images.forEach(function (image, index) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "thumb";
  button.setAttribute("aria-label", image.alt);
  const img = document.createElement("img");
  img.src = image.thumb;
  img.alt = image.alt;
  button.appendChild(img);
  button.addEventListener("click", function () {
    showImage(index);
  });
  thumbsWrap.appendChild(button);
  thumbs.push(button);
});

function showImage(index) {
  current = (index + images.length) % images.length;
  mainImage.classList.add("fade");
  setTimeout(function () {
    mainImage.src = images[current].src;
    mainImage.alt = images[current].alt;
    caption.textContent = images[current].caption;
    mainImage.classList.remove("fade");
  }, 220);
  thumbs.forEach(function (thumb, i) {
    thumb.classList.toggle("active", i === current);
  });
}

prevBtn.addEventListener("click", function () {
  showImage(current - 1);
});

nextBtn.addEventListener("click", function () {
  showImage(current + 1);
});

caption.textContent = images[0].caption;
thumbs[0].classList.add("active");
