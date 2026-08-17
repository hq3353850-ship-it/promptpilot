const promptInput = document.getElementById("prompt");

const taskType = document.getElementById("taskType");

const tone = document.getElementById("tone");

const audience = document.getElementById("audience");

const enhanceButton =
    document.getElementById("enhanceButton");

const emptyState =
    document.getElementById("emptyState");

const loading =
    document.getElementById("loading");

const result =
    document.getElementById("result");

const enhancedPrompt =
    document.getElementById("enhancedPrompt");

const score =
    document.getElementById("score");

const scoreBar =
    document.getElementById("scoreBar");

const copyButton =
    document.getElementById("copyButton");

const regenerateButton =
    document.getElementById("regenerateButton");


let lastPrompt = "";


/* ENHANCE */

enhanceButton.addEventListener("click", enhancePrompt);


async function enhancePrompt() {

    const prompt = promptInput.value.trim();

    if (!prompt) {

        alert("Please enter a prompt first.");

        promptInput.focus();

        return;
    }


    lastPrompt = prompt;


    showLoading();


    try {

        const response = await fetch("/api/enhance", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                prompt,

                taskType:
                    taskType.value,

                tone:
                    tone.value,

                audience:
                    audience.value.trim() ||
                    "General audience"

            })

        });


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.error ||
                "Unable to enhance prompt."
            );

        }


        showResult(data);


    } catch (error) {

        console.error(error);

        alert(error.message);

        showEmpty();

    }

}


/* LOADING */

function showLoading() {

    emptyState.classList.add("hidden");

    result.classList.add("hidden");

    loading.classList.remove("hidden");

    enhanceButton.disabled = true;

    enhanceButton.innerHTML =
        "<span>✦</span> Enhancing...";
}


/* EMPTY */

function showEmpty() {

    emptyState.classList.remove("hidden");

    loading.classList.add("hidden");

    result.classList.add("hidden");

    enhanceButton.disabled = false;

    enhanceButton.innerHTML =
        "<span>✦</span> Enhance Prompt <span>→</span>";

}


/* RESULT */

function showResult(data) {

    emptyState.classList.add("hidden");

    loading.classList.add("hidden");

    result.classList.remove("hidden");

    enhanceButton.disabled = false;

    enhanceButton.innerHTML =
        "<span>✦</span> Enhance Prompt <span>→</span>";


    enhancedPrompt.textContent =
        data.enhancedPrompt;


    score.textContent =
        data.score;


    scoreBar.style.width =
        `${data.score}%`;

}


/* COPY */

copyButton.addEventListener(
    "click",
    async () => {

        const text =
            enhancedPrompt.textContent;

        if (!text) return;


        try {

            await navigator.clipboard.writeText(text);

            copyButton.textContent =
                "Copied ✓";


            setTimeout(() => {

                copyButton.textContent =
                    "Copy";

            }, 1800);


        } catch {

            alert(
                "Could not copy the prompt."
            );

        }

    }
);


/* REGENERATE */

regenerateButton.addEventListener(
    "click",
    () => {

        if (!lastPrompt) return;

        enhancePrompt();

    }
);


/* EXAMPLE PROMPTS */

document
    .querySelectorAll(".examples button")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                promptInput.value =
                    button.dataset.example;

                promptInput.focus();

            }
        );

    });


/* KEYBOARD SHORTCUT */

promptInput.addEventListener(
    "keydown",
    event => {

        if (
            event.ctrlKey &&
            event.key === "Enter"
        ) {

            enhancePrompt();

        }

    }
);