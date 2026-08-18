const promptInput =
    document.getElementById("prompt");

const platform =
    document.getElementById("platform");

const taskType =
    document.getElementById("taskType");

const tone =
    document.getElementById("tone");

const audience =
    document.getElementById("audience");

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

const resetButton =
    document.getElementById("resetButton");


let lastPrompt = "";


/*
|--------------------------------------------------------------------------
| ENHANCE BUTTON
|--------------------------------------------------------------------------
*/

enhanceButton.addEventListener(
    "click",
    enhancePrompt
);


async function enhancePrompt() {

    const prompt =
        promptInput.value.trim();


    if (!prompt) {

        alert("Please enter a prompt first.");

        promptInput.focus();

        return;
    }


    lastPrompt = prompt;


    showLoading();


    try {

        const response =
            await fetch("/api/enhance", {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({

                    prompt: prompt,

                    platform:
                        platform
                            ? platform.value
                            : "ChatGPT",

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


/*
|--------------------------------------------------------------------------
| LOADING
|--------------------------------------------------------------------------
*/

function showLoading() {

    emptyState.classList.add(
        "hidden"
    );

    result.classList.add(
        "hidden"
    );

    loading.classList.remove(
        "hidden"
    );


    enhanceButton.disabled = true;


    enhanceButton.innerHTML =
        "<span>✦</span> Enhancing...";
}


/*
|--------------------------------------------------------------------------
| EMPTY STATE
|--------------------------------------------------------------------------
*/

function showEmpty() {

    emptyState.classList.remove(
        "hidden"
    );

    loading.classList.add(
        "hidden"
    );

    result.classList.add(
        "hidden"
    );


    enhanceButton.disabled = false;


    enhanceButton.innerHTML =
        "<span>✦</span> Enhance Prompt <span>→</span>";

}


/*
|--------------------------------------------------------------------------
| SHOW RESULT
|--------------------------------------------------------------------------
*/

function showResult(data) {

    emptyState.classList.add(
        "hidden"
    );

    loading.classList.add(
        "hidden"
    );

    result.classList.remove(
        "hidden"
    );


    enhanceButton.disabled = false;


    enhanceButton.innerHTML =
        "<span>✦</span> Enhance Prompt <span>→</span>";


    enhancedPrompt.textContent =
        data.enhancedPrompt;


    /*
    |--------------------------------------------------------------------------
    | SCORE
    |--------------------------------------------------------------------------
    */

    const calculatedScore =
        data.score !== undefined
            ? data.score
            : calculateScore(
                lastPrompt,
                data.enhancedPrompt
            );


    score.textContent =
        calculatedScore;


    scoreBar.style.width =
        `${calculatedScore}%`;

}


/*
|--------------------------------------------------------------------------
| CALCULATE PROMPT SCORE
|--------------------------------------------------------------------------
|
| If your backend does not provide a score,
| this calculates a simple frontend score.
|
*/

function calculateScore(
    original,
    enhanced
) {

    if (!original || !enhanced) {

        return 0;

    }


    let points = 40;


    /*
    | Length improvement
    */

    if (enhanced.length >
        original.length * 1.5) {

        points += 15;

    }


    /*
    | Context
    */

    if (
        /context|background|objective|goal/i
            .test(enhanced)
    ) {

        points += 10;

    }


    /*
    | Requirements
    */

    if (
        /requirements|specific|include|must/i
            .test(enhanced)
    ) {

        points += 10;

    }


    /*
    | Output format
    */

    if (
        /format|structure|output/i
            .test(enhanced)
    ) {

        points += 10;

    }


    /*
    | Constraints
    */

    if (
        /constraint|avoid|limit|ensure/i
            .test(enhanced)
    ) {

        points += 10;

    }


    /*
    | Detail
    */

    if (enhanced.length > 500) {

        points += 5;

    }


    return Math.min(
        points,
        100
    );

}


/*
|--------------------------------------------------------------------------
| COPY BUTTON
|--------------------------------------------------------------------------
*/

copyButton.addEventListener(
    "click",
    async () => {

        const text =
            enhancedPrompt.textContent;


        if (!text) {

            return;

        }


        try {

            await navigator.clipboard
                .writeText(text);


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


/*
|--------------------------------------------------------------------------
| REGENERATE
|--------------------------------------------------------------------------
*/

regenerateButton.addEventListener(
    "click",
    () => {

        if (!lastPrompt) {

            return;

        }


        enhancePrompt();

    }
);


/*
|--------------------------------------------------------------------------
| RESET
|--------------------------------------------------------------------------
*/

if (resetButton) {

    resetButton.addEventListener(
        "click",
        resetEverything
    );

}


function resetEverything() {

    /*
    | Clear prompt
    */

    promptInput.value = "";


    /*
    | Clear audience
    */

    audience.value = "";


    /*
    | Reset dropdowns
    */

    if (platform) {

        platform.value =
            "ChatGPT";

    }


    taskType.value =
        "General";


    tone.value =
        "Professional";


    /*
    | Clear result
    */

    enhancedPrompt.textContent =
        "";


    score.textContent =
        "0";


    scoreBar.style.width =
        "0%";


    /*
    | Clear previous prompt
    */

    lastPrompt = "";


    /*
    | Reset copy button
    */

    copyButton.textContent =
        "Copy";


    /*
    | Show empty state
    */

    showEmpty();


    /*
    | Focus prompt box
    */

    promptInput.focus();

}


/*
|--------------------------------------------------------------------------
| EXAMPLE PROMPTS
|--------------------------------------------------------------------------
*/

document
    .querySelectorAll(
        ".examples button"
    )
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


/*
|--------------------------------------------------------------------------
| KEYBOARD SHORTCUT
|--------------------------------------------------------------------------
|
| Ctrl + Enter = Enhance
|
*/

promptInput.addEventListener(
    "keydown",
    event => {

        if (
            event.ctrlKey &&
            event.key === "Enter"
        ) {

            event.preventDefault();

            enhancePrompt();

        }

    }
);