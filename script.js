"use strict";

/* =====================================
   1. بيانات الفرح: عدّل هنا بس
===================================== */

const WEDDING = {
    groom: "آدم",
    bride: "ليلى",

    // السنة-الشهر-اليوم T الساعة:الدقيقة (اليوم والشهر والوقت بيتكتبوا لوحدهم في الدعوة)
    date: "2027-04-16T20:00:00",
    durationHours: 4,

    venue: "قاعة ليالي اللؤلؤ",
    address: "كورنيش النيل، المعادي، القاهرة",

    // كلمة البحث أو الإحداثيات اللي الخريطة هتفتح عليها، مثال: "31.12816,30.64108"
    mapSearch: "المعادي، القاهرة",
    // لو عندك لينك جوجل ماب للقاعة حطه هنا، ولو فاضي هيستخدم mapSearch
    mapUrl: "",

    // رقم واتساب استقبال التهاني
    whatsappNumber: "201012087282",

    // file: نسخة احتياطية في assets لو اللينك مفتحش.
    // لصور عميل حقيقي: امسح url وحط الصورة مكان الملف بنفس الاسم.
    photos: {
        cover: { url: "https://images.unsplash.com/photo-1726694064556-c9565e8e81c9", file: "assets/couple.jpg" },
        gallery: [
            { url: "https://images.unsplash.com/photo-1658243862459-145b453dd74e", file: "assets/gallery-1.jpg" },
            { url: "https://images.unsplash.com/photo-1726694065237-2f1be185c5c2", file: "assets/gallery-2.jpg" },
            { url: "https://images.unsplash.com/photo-1726694064399-8aef90930874", file: "assets/gallery-3.jpg" }
        ]
    }
};

/* =====================================
   2. عناصر الصفحة
===================================== */

const $ = id => document.getElementById(id);
const setText = (selector, value) =>
    document.querySelectorAll(selector).forEach(element => { element.textContent = value; });

const intro = $("introScreen");
const invitation = $("invitation");
const openButton = $("openInvitation");
const music = $("weddingMusic");
const musicButton = $("musicButton");

const weddingDate = new Date(WEDDING.date);
const mapLink = WEDDING.mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(WEDDING.mapSearch);

/* =====================================
   3. كتابة البيانات في الدعوة
===================================== */

function datePart(options) {
    return new Intl.DateTimeFormat("ar-EG-u-nu-latn", options).format(weddingDate);
}

function timeText() {
    const hours = weddingDate.getHours();
    const minutes = String(weddingDate.getMinutes()).padStart(2, "0");
    return `${hours % 12 || 12}:${minutes} ${hours < 12 ? "صباحًا" : "مساءً"}`;
}

function setPhoto(image, photo) {
    image.addEventListener("error", () => { image.src = photo.file; }, { once: true });
    image.src = photo.url ? photo.url + "?q=80&auto=format&fit=max&w=1400" : photo.file;
}

function updateWeddingDetails() {
    const weekday = datePart({ weekday: "long" });
    const day = datePart({ day: "numeric" });
    const month = datePart({ month: "long" });
    const year = datePart({ year: "numeric" });

    setText("[data-groom]", WEDDING.groom);
    setText("[data-bride]", WEDDING.bride);
    setText("[data-weekday]", weekday);
    setText("[data-day]", day);
    setText("[data-month]", month);
    setText("[data-year]", year);

    // أول حرف من كل اسم على ختم الشمع
    setText("#sealGroom", WEDDING.groom[0]);
    setText("#sealBride", WEDDING.bride[0]);

    setText("#detailDate", `${weekday}، ${day} ${month} ${year}`);
    setText("#detailTime", timeText());
    setText("#detailVenue, #mapVenueName", WEDDING.venue);
    setText("#detailAddress, #mapVenueAddress", WEDDING.address);

    $("weddingMap").src = "https://maps.google.com/maps?q=" +
        encodeURIComponent(WEDDING.mapSearch) + "&z=14&hl=ar&output=embed";
    $("openMapDirections").href = mapLink;

    document.querySelectorAll("[data-photo]").forEach(image => {
        const key = image.dataset.photo;
        setPhoto(image, key === "cover" ? WEDDING.photos.cover : WEDDING.photos.gallery[key]);
    });

    document.title = `دعوة فرح ${WEDDING.groom} و${WEDDING.bride}`;
}

/* =====================================
   4. فتح الظرف
===================================== */

let opened = false;

function openInvitation() {
    if (opened) return;
    opened = true;

    // الدعوة بتفتح فورًا حتى لو الموسيقى اتأخرت في التحميل
    music.play().catch(() => updateMusicButton());

    window.scrollTo(0, 0);
    intro.classList.add("opening");

    const wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 50 : 1650;
    setTimeout(() => {
        intro.hidden = true;
        invitation.inert = false;
        document.body.classList.remove("locked");
    }, wait);
}

openButton.addEventListener("click", openInvitation);
$("seal").addEventListener("click", openInvitation);

/* =====================================
   5. الموسيقى
===================================== */

function updateMusicButton() {
    const playing = !music.paused;
    const label = playing ? "إيقاف الموسيقى" : "تشغيل الموسيقى";
    musicButton.classList.toggle("playing", playing);
    musicButton.setAttribute("aria-label", label);
    musicButton.title = label;
}

musicButton.addEventListener("click", () => {
    if (music.paused) music.play().catch(() => updateMusicButton());
    else music.pause();
});

music.addEventListener("play", updateMusicButton);
music.addEventListener("pause", updateMusicButton);

/* =====================================
   6. العد التنازلي
===================================== */

let countdownTimer = null;

function updateCountdown() {
    const left = Math.max(0, weddingDate.getTime() - Date.now());
    const pad = value => String(value).padStart(2, "0");
    const days = Math.floor(left / 86400000);

    $("days").textContent = pad(days);
    $("daysLabel").textContent = days >= 3 && days <= 10 ? "أيام" : "يوم";
    $("hours").textContent = pad(Math.floor(left / 3600000) % 24);
    $("minutes").textContent = pad(Math.floor(left / 60000) % 60);
    $("seconds").textContent = pad(Math.floor(left / 1000) % 60);

    if (left === 0) {
        clearInterval(countdownTimer);
        $("countdownMessage").textContent = "أجمل يوم وصل، نتمنى لكم فرحة لا تُنسى";
    } else {
        $("countdownMessage").textContent = "الفرحة قربت، مستنيينكم تشاركونا أجمل يوم";
    }
}

/* =====================================
   7. رسم القاعة لما توصلها
===================================== */

function drawHall() {
    const hall = $("hall");
    if (!("IntersectionObserver" in window)) return;

    hall.querySelectorAll("path").forEach(path => path.setAttribute("pathLength", "1"));
    hall.classList.add("waiting");

    const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        hall.classList.add("drawn");
        hall.classList.remove("waiting");
        observer.disconnect();
    }, { threshold: 0.35 });

    observer.observe(hall);
}

/* =====================================
   8. تكبير الصور
===================================== */

const lightbox = $("lightbox");
let lastPhoto = null;

function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("locked");
    lastPhoto?.focus({ preventScroll: true });
}

document.querySelectorAll(".gallery-item").forEach(button => {
    button.addEventListener("click", () => {
        const image = button.querySelector("img");
        lastPhoto = button;
        $("lightboxImage").src = image.currentSrc || image.src;
        $("lightboxImage").alt = image.alt;
        lightbox.hidden = false;
        $("lightboxClose").focus();
    });
});

$("lightboxClose").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeLightbox(); });

/* =====================================
   9. إضافة الفرح إلى التقويم
===================================== */

const calendarDate = date => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const calendarText = value => String(value).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, "\\$&");

$("calendarButton").addEventListener("click", () => {
    const end = new Date(weddingDate.getTime() + WEDDING.durationHours * 3600000);

    const content = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Wedding Invitation//AR",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        `UID:wedding-${weddingDate.getTime()}@invitation.local`,
        `DTSTAMP:${calendarDate(new Date())}`,
        `DTSTART:${calendarDate(weddingDate)}`,
        `DTEND:${calendarDate(end)}`,
        `SUMMARY:${calendarText(`فرح ${WEDDING.groom} و${WEDDING.bride}`)}`,
        `LOCATION:${calendarText(`${WEDDING.venue} - ${WEDDING.address}`)}`,
        "END:VEVENT",
        "END:VCALENDAR"
    ].join("\r\n");

    const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "wedding-invitation.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});

/* =====================================
   10. مشاركة الدعوة ونسخ الرابط
===================================== */

let copyTimer = null;

async function copyInvitationLink() {
    const button = $("copyButton");
    try {
        await navigator.clipboard.writeText(location.href);
        button.textContent = "تم نسخ الرابط";
    } catch {
        button.textContent = "انسخ الرابط من شريط العنوان";
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { button.textContent = "انسخ رابط الدعوة"; }, 2500);
}

$("copyButton").addEventListener("click", copyInvitationLink);

$("shareButton").addEventListener("click", async () => {
    if (!navigator.share) return copyInvitationLink();
    try {
        await navigator.share({
            title: document.title,
            text: `يسعدنا دعوتكم لحضور فرح ${WEDDING.groom} و${WEDDING.bride}`,
            url: location.href
        });
    } catch (error) {
        if (error.name !== "AbortError") copyInvitationLink();
    }
});

/* =====================================
   11. التهنئة عبر واتساب
===================================== */

$("wishesForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = $("wishesName").value.trim();
    const message = $("wishesMessage").value.trim();

    if (!name || !message) {
        $("wishesStatus").textContent = "اكتب اسمك ورسالة التهنئة أولًا.";
        return;
    }

    const text = `تهنئة بمناسبة فرح ${WEDDING.groom} و${WEDDING.bride}\n\n` +
        `الاسم: ${name}\n\nرسالة التهنئة:\n${message}`;

    $("wishesStatus").textContent = "بنفتح واتساب، دوس إرسال من هناك.";
    window.open(`https://wa.me/${WEDDING.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
});

/* =====================================
   12. تشغيل الصفحة
===================================== */

updateWeddingDetails();
updateMusicButton();
updateCountdown();
countdownTimer = setInterval(updateCountdown, 1000);
drawHall();
