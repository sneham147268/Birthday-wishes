// ======================================
// BACKGROUND MUSIC
// ======================================

function getMusic() {
    return document.getElementById("bgMusic");
}

function startMusic(userInitiated) {

    const audio = getMusic();

    if (!audio) return;

    if (!audio.paused) {
        updateMusicLabel(true);
        return;
    }

    audio.muted = false;
    audio.volume = 1;

    audio.play()
        .then(() => {
            updateMusicLabel(true);
            removeAutoplayRetry();
        })
        .catch(error => {
            updateMusicLabel(false);

            if (error.name === "NotAllowedError") {
                document.addEventListener("pointerdown", retryMusicAfterInteraction);
                document.addEventListener("keydown", retryMusicAfterInteraction);

                if (userInitiated) {
                    alert("Chrome blocked music playback. Allow sound for this site, then try again.");
                }
            } else {
                console.error("Could not start background music.", error);

                if (userInitiated) {
                    alert("The birthday music could not be played. Check that the music file is in the website folder.");
                }
            }
        });
}

function retryMusicAfterInteraction(event) {

    const target = event.target;

    if (target && target.closest && target.closest(".music-btn")) return;

    removeAutoplayRetry();
    startMusic();
}

function removeAutoplayRetry() {

    document.removeEventListener("pointerdown", retryMusicAfterInteraction);
    document.removeEventListener("keydown", retryMusicAfterInteraction);
}

function initializeMusic() {

    const audio = getMusic();

    if (!audio) return;

    audio.addEventListener("play", () => updateMusicLabel(true));
    audio.addEventListener("pause", () => updateMusicLabel(false));
    updateMusicLabel(!audio.paused);

    const params = new URLSearchParams(window.location.search);
    const savedTime = Number(params.get("musicTime"));
    const shouldPlay = params.get("musicPlaying") !== "0";

    const resumeMusic = () => {

        if (params.has("musicTime") && Number.isFinite(savedTime) && savedTime >= 0) {
            audio.currentTime = Math.min(savedTime, Math.max(0, audio.duration - 0.05));
        }

        if (shouldPlay) {
            startMusic();
        } else {
            updateMusicLabel(false);
        }

    };

    if (audio.readyState >= 1) {
        resumeMusic();
    } else {
        audio.addEventListener("loadedmetadata", resumeMusic, { once: true });
    }
}

function preserveMusicAcrossNavigation(event) {

    const target = event.target;
    const link = target && target.closest ? target.closest("a[href]") : null;

    if (
        !link ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        (link.target && link.target !== "_self")
    ) {
        return;
    }

    const destination = new URL(link.href);

    if (
        destination.protocol !== window.location.protocol ||
        destination.host !== window.location.host ||
        !destination.pathname.toLowerCase().endsWith(".html")
    ) {
        return;
    }

    const audio = getMusic();

    if (!audio) return;

    destination.searchParams.set("musicTime", String(audio.currentTime));
    destination.searchParams.set("musicPlaying", audio.paused ? "0" : "1");
    link.href = destination.href;
}

function toggleMusic() {

    const audio = getMusic();

    if (!audio) {
        alert("Add birthday-song.mp3 to the website folder first.");
        return;
    }

    if (audio.paused) {

        startMusic(true);

    } else {

        audio.pause();
        updateMusicLabel(false);

    }
}

function updateMusicLabel(isOn) {

    const label = document.getElementById("musicState");
    const button = document.querySelector(".music-btn");

    if (label) {
        label.textContent = isOn ? "On" : "Click to play";
    }

    if (button) {
        button.setAttribute("aria-pressed", String(isOn));
        button.setAttribute(
            "aria-label",
            isOn ? "Pause background music" : "Play background music"
        );
        button.title = isOn
            ? "Pause background music"
            : "Click to play background music";
    }
}

initializeMusic();
document.addEventListener("click", preserveMusicAcrossNavigation);


// ======================================
// ENVELOPE ANIMATION
// ======================================

const envelope = document.getElementById("envelope");

if (envelope) {

    envelope.addEventListener("click", () => {

        envelope.classList.toggle("open");

    });

}
