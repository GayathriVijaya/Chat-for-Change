// class Chatbox {
//     constructor() {
//         this.args = {
//             openButton: document.querySelector('.chatbox__button'),
//             chatBox: document.querySelector('.chatbox__support'),
//             sendButton: document.querySelector('.send__button'),
//             body: document.body
//         };
//         this.state = false;
//         this.messages = [];
//     }

//     display() {
//         const { openButton, chatBox, sendButton } = this.args;

//         openButton.addEventListener('click', () => this.toggleState(chatBox));
//         sendButton.addEventListener('click', () => this.onSendButton(chatBox));

//         const node = chatBox.querySelector('input');
//         node.addEventListener('keyup', ({ key }) => {
//             if (key === "Enter") {
//                 this.onSendButton(chatBox);
//             }
//         });
//     }

//     toggleState(chatBox) {
//         this.state = !this.state;
//         if (this.state) {
//             chatBox.classList.add('chatbox--active');
//         } else {
//             chatBox.classList.remove('chatbox--active');
//         }
//         chatBox.style.display = this.state ? 'block' : 'none';
//     }

//     onSendButton(chatBox) {
//         const textField = chatBox.querySelector('input');
//         let text1 = textField.value;
//         if (text1 === "") {
//             return;
//         }
//         let msg1 = { name: "User", message: text1 };
//         this.messages.push(msg1);

//         fetch('/predict', {
//             method: 'POST',
//             body: JSON.stringify({ message: text1 }),
//             mode: 'cors',
//             headers: {
//                 'Content-Type': 'application/json'
//             },
//         })
//         .then(r => r.json())
//         .then(r => {
//             let msg2 = { name: "Sam", message: r.answer };
//             this.messages.push(msg2);
//             this.updateChatText(chatBox);
//             this.updateBackgroundAndMusic(msg2.message);
//             textField.value = '';
//         }).catch((error) => {
//             console.error('Error:', error);
//             this.updateChatText(chatBox);
//             textField.value = '';
//         });
//     }

//     updateChatText(chatbox) {
//         var html = '';
//         this.messages.forEach(function(item) {
//             if (item.name === "Sam") {
//                 html += '<div class="messages__item messages__item--visitor">' + item.message + '</div>';
//             } else {
//                 html += '<div class="messages__item messages__item--operator">' + item.message + '</div>';
//             }
//         });
//         const chatmessage = chatbox.querySelector('.chatbox__messages');
//         chatmessage.innerHTML = html;
//         chatmessage.scrollTop = chatmessage.scrollHeight;
//     }

//     updateBackgroundAndMusic(message) {
//         const keywords = {
//             stress: { background: 'stress.jpeg', music: 'stress.mp3' },
//             anxiety: { background: 'anxiety.jpg', music: 'anxiety.mp3' },
//             happy: { background: 'happy.jpeg', music: 'happy.mp3' }
//         };
    
//         const chatBox = this.args.chatBox;
//         const audioElement = document.getElementById('background-music');
//         let found = false;
    
//         for (const keyword in keywords) {
//             if (message.toLowerCase().includes(keyword)) {
//                 chatBox.style.backgroundImage = `url("${$SCRIPT_ROOT}/static/image/${keywords[keyword].background}")`;
//                 chatBox.style.backgroundSize = 'cover';
//                 chatBox.style.backgroundPosition = 'center';
//                 chatBox.style.backgroundRepeat = 'no-repeat';
//                 chatBox.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'; // 50% transparent overlay effect
    
//                 if (audioElement) {
//                     audioElement.src = `${$SCRIPT_ROOT}/static/music/${keywords[keyword].music}`;
//                     audioElement.play();
//                 }
//                 found = true;
//                 break;
//             }
//         }
    
//         if (!found) {
//             chatBox.style.backgroundImage = `url("${$SCRIPT_ROOT}/static/image/default.jpeg")`;
//             chatBox.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'; // 50% transparent overlay effect
    
//             if (audioElement) {
//                 audioElement.src = `${$SCRIPT_ROOT}/static/music/default.mp3`;
//                 audioElement.play();
//             }
//         }
//     }
    
// }

// const chatbox = new Chatbox();
// chatbox.display();











class Chatbox {
    constructor() {
        this.args = {
            openButton: document.querySelector('.chatbox__button'),
            chatBox: document.querySelector('.chatbox__support'),
            sendButton: document.querySelector('.send__button'),
            voiceButton: document.querySelector('.chatbox__voice--button'), // Voice button selector
            body: document.body
        };
        this.state = false;
        this.messages = [];
    }

    display() {
        const { openButton, chatBox, sendButton, voiceButton } = this.args;

        openButton.addEventListener('click', () => this.toggleState(chatBox));
        sendButton.addEventListener('click', () => this.onSendButton(chatBox));
        voiceButton.addEventListener('click', () => this.onVoiceInput(chatBox));

        const node = chatBox.querySelector('input');
        node.addEventListener('keyup', ({ key }) => {
            if (key === "Enter") {
                this.onSendButton(chatBox);
            }
        });
    }

    onVoiceInput(chatBox) {
        const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.lang = "en-US";
        recognition.interimResults = false;

        recognition.onstart = () => {
            console.log("Voice recognition started...");
        };

        recognition.onspeechend = () => {
            recognition.stop();
            console.log("Voice recognition stopped.");
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            console.log("Voice Input: ", transcript);

            const textField = chatBox.querySelector('input');
            textField.value = transcript; // Set the transcribed text to the input field
            this.onSendButton(chatBox);  // Automatically send the message
        };

        recognition.onerror = (event) => {
            console.error("Voice recognition error: ", event.error);
        };

        recognition.start();
    }

    toggleState(chatBox) {
        this.state = !this.state;
        if (this.state) {
            chatBox.classList.add('chatbox--active');
        } else {
            chatBox.classList.remove('chatbox--active');
        }
        chatBox.style.display = this.state ? 'block' : 'none';
    }

    onSendButton(chatBox) {
        const textField = chatBox.querySelector('input');
        let text1 = textField.value;
        if (text1 === "") {
            return;
        }
        let msg1 = { name: "User", message: text1 };
        this.messages.push(msg1);

        fetch('/predict', {
            method: 'POST',
            body: JSON.stringify({ message: text1 }),
            mode: 'cors',
            headers: {
                'Content-Type': 'application/json'
            },
        })
        .then(r => r.json())
        .then(r => {
            let msg2 = { name: "Sam", message: r.answer };
            this.messages.push(msg2);
            this.updateChatText(chatBox);
            this.updateBackgroundAndMusic(msg2.message);
            textField.value = '';
        }).catch((error) => {
            console.error('Error:', error);
            this.updateChatText(chatBox);
            textField.value = '';
        });
    }

    updateChatText(chatbox) {
        var html = '';
        this.messages.forEach(function(item) {
            if (item.name === "Sam") {
                html += '<div class="messages__item messages__item--visitor">' + item.message + '</div>';
            } else {
                html += '<div class="messages__item messages__item--operator">' + item.message + '</div>';
            }
        });
        const chatmessage = chatbox.querySelector('.chatbox__messages');
        chatmessage.innerHTML = html;
        chatmessage.scrollTop = chatmessage.scrollHeight;
    }

    updateBackgroundAndMusic(message) {
        // Define responses with their corresponding background and music
        const responses = {
            "Stress can be overwhelming. I can provide you sound therapies to help you unwind.": {
                background: 'stress_issues.jpg',
                music: 'stress_issues.mp3'
            },
            "Anxiety can be distressing. I can provide you sound therapies to help you relax.": {
                background: 'anxiety_issues.jpg',
                music: 'anxiety_issues.mp3'
            },
            "Marriage issues can be challenging. I can provide you sound therapies to help ease the tension.": {
                background: 'marriage_issues.jpg',
                music: 'marriage_issues.mp3'
            },
            "Feeling lonely can be tough. I can provide you sound therapies to soothe your mind.": {
                background: 'lonliness.avif',
                music: 'lonliness_issues.mp3'
            },
            "Healing from trauma takes time. I can provide you sound therapies to bring comfort.": {
                background: 'trauma.jpg',
                music: 'trauma_issues.mp3'
            },
            "Overthinking can be overwhelming. I can provide you sound therapies to calm your mind.": {
                background: 'overthinking.jpg',
                music: 'overthinking_issues.mp3'
            },
            "Sadness can feel heavy. I can provide you sound therapies to uplift your mood.": {
                background: 'sad.jpg',
                music: 'Lovely-Long-Version-chosic.com_.mp3'
            },
            "Relationship problems can be tough. I can provide you sound therapies to help ease your stress.": {
                background: 'relationship_issues.jpg',
                music: 'relationship_issues.mp3'
            },
        };

    
        const chatBox = this.args.chatBox;
        const audioElement = document.getElementById('background-music');
        let found = false;
    
        // Check if the message matches any of the predefined responses
        for (const response in responses) {
            if (message.toLowerCase().includes(response.toLowerCase())) {
                chatBox.style.backgroundImage = `url("${$SCRIPT_ROOT}/static/image/${responses[response].background}")`;
                chatBox.style.backgroundSize = 'cover';
                chatBox.style.backgroundPosition = 'center';
                chatBox.style.backgroundRepeat = 'no-repeat';
                chatBox.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'; // 50% transparent overlay effect
    
                if (audioElement) {
                    audioElement.src = `${$SCRIPT_ROOT}/static/music/${responses[response].music}`;
                    audioElement.play();
                }
                found = true;
                break;
            }
        }
    
        // // If no match was found, set a default background and music
        // if (!found) {
        //     chatBox.style.backgroundImage = `url("${$SCRIPT_ROOT}/static/image/default.jpeg")`;
        //     chatBox.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'; // 50% transparent overlay effect
    
        //     if (audioElement) {
        //         audioElement.src = `${$SCRIPT_ROOT}/static/music/default.mp3`;
        //         audioElement.play();
        //     }
        // }
    }
    
}

const chatbox = new Chatbox();
chatbox.display();
