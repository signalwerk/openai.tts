class TTSConverter {
    constructor() {
        this.apiKey = '';
        this.initializeElements();
        this.loadApiKey();
        this.attachEventListeners();
    }

    initializeElements() {
        this.apiKeyInput = document.getElementById('apiKey');
        this.textInput = document.getElementById('textInput');
        this.instructionInput = document.getElementById('instruction');
        this.voiceSelect = document.getElementById('voice');
        this.convertBtn = document.getElementById('convertBtn');
        this.audioContainer = document.getElementById('audioContainer');
        this.audioPlayer = document.getElementById('audioPlayer');
        this.downloadLink = document.getElementById('downloadLink');
        this.status = document.getElementById('status');
    }

    loadApiKey() {
        const savedApiKey = localStorage.getItem('openai_api_key');
        if (savedApiKey) {
            this.apiKeyInput.value = savedApiKey;
            this.apiKey = savedApiKey;
        }
    }

    saveApiKey() {
        this.apiKey = this.apiKeyInput.value.trim();
        if (this.apiKey) {
            localStorage.setItem('openai_api_key', this.apiKey);
        }
    }

    attachEventListeners() {
        this.apiKeyInput.addEventListener('input', () => {
            this.saveApiKey();
        });

        this.convertBtn.addEventListener('click', () => {
            this.convertTextToSpeech();
        });

        // Allow Enter key in textarea without triggering conversion
        this.textInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.convertTextToSpeech();
            }
        });
    }

    showStatus(message, isError = false) {
        this.status.textContent = message;
        this.status.style.color = isError ? '#d32f2f' : '#666';
    }

    async convertTextToSpeech() {
        const text = this.textInput.value.trim();
        const apiKey = this.apiKeyInput.value.trim();
        const voice = this.voiceSelect.value;
        const instruction = this.instructionInput.value.trim();

        // Validation
        if (!apiKey) {
            this.showStatus('Please enter your OpenAI API key', true);
            return;
        }

        if (!text) {
            this.showStatus('Please enter text to convert', true);
            return;
        }

        if (text.length > 4096) {
            this.showStatus('Text is too long. Maximum 4096 characters allowed.', true);
            return;
        }

        // Save API key
        this.saveApiKey();

        // Disable button and show loading status
        this.convertBtn.disabled = true;
        this.convertBtn.textContent = 'Converting...';
        this.showStatus('Converting text to speech...');
        this.audioContainer.style.display = 'none';

        try {
            // Prepare request body
            const requestBody = {
                model: 'gpt-4o-mini-tts',
                input: text,
                voice: voice,
                response_format: 'mp3'
            };

            // Add instruction if provided
            if (instruction) {
                requestBody.instruction = instruction;
            }

            const response = await fetch('https://api.openai.com/v1/audio/speech', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
            }

            const audioBlob = await response.blob();
            const audioUrl = URL.createObjectURL(audioBlob);

            // Set up audio player
            this.audioPlayer.src = audioUrl;
            this.downloadLink.href = audioUrl;
            this.downloadLink.download = `speech_${Date.now()}.mp3`;

            // Show audio container
            this.audioContainer.style.display = 'block';
            this.showStatus('Conversion completed successfully!');

        } catch (error) {
            console.error('Error:', error);
            this.showStatus(`Error: ${error.message}`, true);
        } finally {
            // Re-enable button
            this.convertBtn.disabled = false;
            this.convertBtn.textContent = 'Convert to Speech';
        }
    }
}

// Initialize the TTS converter when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new TTSConverter();
});
