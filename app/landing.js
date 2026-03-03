import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import WaterBackground from '../components/WaterBackground';
import { styles } from '../styles/landing.styles';
import { Config } from '../constants/Config';

import { useRouter } from 'expo-router';

const TypewriterText = ({ text, style, speed = 60, pause = 1000 }) => {
    const [displayedText, setDisplayedText] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);
    const [index, setIndex] = useState(0);

    useEffect(() => {
        let timeout;

        if (!isDeleting && index < text.length) {
            timeout = setTimeout(() => {
                setDisplayedText((prev) => prev + text.charAt(index));
                setIndex(index + 1);
            }, speed);
        }
        else if (!isDeleting && index === text.length) {
            timeout = setTimeout(() => {
                setIsDeleting(true);
            }, pause);
        }
        else if (isDeleting && index > 0) {
            timeout = setTimeout(() => {
                setDisplayedText((prev) => prev.slice(0, -1));
                setIndex(index - 1);
            }, speed / 2);
        }
        else if (isDeleting && index === 0) {
            setIsDeleting(false);
        }

        return () => clearTimeout(timeout);
    }, [index, isDeleting, text]);

    return <Text style={style}>{displayedText}</Text>;
};


const SvgMic = ({ size = 28, color = "#00f2ff" }) => (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
                d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"
                fill={color}
            />
            <Path
                d="M19 10v2a7 7 0 0 1-14 0v-2"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <Path
                d="M12 19v4M8 23h8"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    </View>
);
const SvgDoctor = ({ size = 28, color = "#94a3b8" }) => (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <Path
            d="M32 8c-8 0-14 6-14 14v4c0 4 2 8 6 10v4h16v-4c4-2 6-6 6-10v-4c0-8-6-14-14-14z"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <Path
            d="M16 56c0-8 8-12 16-12s16 4 16 12"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
        />
        <Path
            d="M22 44v6M42 44v6"
            stroke={color}
            strokeWidth="2.5"
        />
    </Svg>
);

// Update the backend URL in constants/Config.js
const API_BASE_URL = Config.API_BASE_URL;

const LANG_MAP = {
    "en-IN": { code: "en", locale: "en-IN", name: "English" },
    // "te-IN": { code: "te", locale: "te-IN", name: "తెలుగు" },
    // "hi-IN": { code: "hi", locale: "hi-IN", name: "हिन्दी" },
    // "or-IN": { code: "or", locale: "or-IN", name: "ଓଡ଼ିଆ" },
};

export default function LandingPage() {

    const [messages, setMessages] = useState([]);
    const [language, setLanguage] = useState("en-IN");
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [sessionStarted, setSessionStarted] = useState(false);
    const [manualInput, setManualInput] = useState("");
    const scrollViewRef = useRef();

    const sessionIdRef = useRef(null);
    const router = useRouter();

    const generateUUID = () => {
        return Date.now().toString() + '-' + Math.random().toString(36).substr(2, 9);
    };


    const addMessage = (message) => {
        if (message.text) {
            message.text = message.text.replace(/\*\*/g, '');
        }
        setMessages(prev => [...prev, { id: Date.now(), ...message }]);
    };

    const processManualText = async (text) => {
        if (!text.trim()) return;

        // Ensure session exists
        if (!sessionIdRef.current) {
            sessionIdRef.current = generateUUID();
            setSessionStarted(true);
        }

        const normalizedLang = LANG_MAP[language]?.code || "en";
        const isEnglish = normalizedLang === "en";

        // Add user message immediately
        addMessage({ sender: 'user', text: text });
        setIsProcessing(true);

        try {
            let finalText = text;
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 40000); // Increased to 40s for slow ngrok
            const startTime = Date.now();

            // 1. Translate if not English
            if (!isEnglish) {
                console.log(`--- Translating from ${normalizedLang} to en ---`);
                const transResponse = await fetch(`${API_BASE_URL}/api/transulate/text-translate`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true'
                    },
                    signal: controller.signal,
                    body: JSON.stringify({
                        text: text,
                        source_lang: normalizedLang,
                        target_lang: "en"
                    }),
                });

                const transData = await transResponse.json();
                if (transData.translation) {
                    finalText = transData.translation;
                }
            }

            // 2. Send to Voice API
            console.log(`--- Hitting Backend: ${API_BASE_URL}/api/collect/voice ---`);
            const voiceResponse = await fetch(`${API_BASE_URL}/api/collect/voice`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true'
                },
                signal: controller.signal,
                body: JSON.stringify({
                    session_id: sessionIdRef.current,
                    user_input: finalText,
                    lang: normalizedLang,
                }),
            });
            clearTimeout(timeoutId);

            console.log('--- Voice API Status ---', voiceResponse.status);
            if (!voiceResponse.ok) {
                const errorText = await voiceResponse.text();
                throw new Error(`Server returned ${voiceResponse.status}: ${errorText.substring(0, 100)}`);
            }
            const voiceData = await voiceResponse.json();
            if (!voiceData) throw new Error("Null response from server");

            const askObj = voiceData?.ask || voiceData?.response || voiceData;
            const botResponse = askObj?.advice_text || voiceData?.text || "";
            const audioBase64 = askObj?.audio_base64 || null;
            const hospitals = voiceData?.hospitals || [];

            if (botResponse) {
                addMessage({ sender: 'bot', text: botResponse, hospitals: hospitals });
            }
        } catch (error) {
            console.error('Manual text processing failed:', error);
            const errorMsg = error.name === 'AbortError' ? 'Backend timed out. Please try again.' : 'Failed to process text.';
            Alert.alert('Connection Error', errorMsg);
            addMessage({ sender: 'system', text: `Error: ${errorMsg}` });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <LinearGradient
            colors={['#020617', '#071a2f', '#001a33']}
            style={{ flex: 1 }}
        >
            <WaterBackground />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>Health Care Assistant</Text>

                <Pressable
                    style={styles.doctorIconWrapper}
                    disabled={true}
                >
                    <SvgDoctor />
                </Pressable>

            </View>

            <ScrollView
                ref={scrollViewRef}
                style={[styles.chatArea, { backgroundColor: 'transparent' }]}
                contentContainerStyle={{ paddingBottom: 20 }}
                onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
            >
                {messages.length === 0 ? (
                    <View style={{ flex: 1, justifyContent: 'center', marginTop: 100 }}>
                        <TypewriterText
                            text=" Welcome"
                            style={styles.title}
                            speed={60}
                            pause={1500}
                        />
                        <Text style={styles.subtitle}>
                            Choose Your Language and tap mic to start
                        </Text>
                    </View>
                ) : (
                    messages.map(msg => (
                        <View key={msg.id}>
                            <View
                                style={msg.sender === 'user' ? styles.userBubble :
                                    msg.sender === 'system' ? styles.systemBubble :
                                        styles.botBubble}
                            >
                                <Text style={msg.sender === 'user' ? styles.userText :
                                    msg.sender === 'system' ? styles.systemText :
                                        styles.botText}>
                                    {msg.text}
                                </Text>
                            </View>
                            {msg.hospitals && msg.hospitals.length > 0 && (
                                <View style={{ paddingHorizontal: 20, marginTop: 10 }}>
                                    <Text style={{ color: '#00f2ff', fontSize: 14, fontWeight: '600', marginBottom: 8 }}>
                                        📍 Nearest Hospitals:
                                    </Text>
                                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                        {msg.hospitals.map((h, i) => (
                                            <Pressable
                                                key={i}
                                                style={{
                                                    backgroundColor: 'rgba(0, 242, 255, 0.1)',
                                                    borderWidth: 1,
                                                    borderColor: '#00f2ff',
                                                    borderRadius: 12,
                                                    padding: 12,
                                                    marginRight: 10,
                                                    minWidth: 150
                                                }}
                                                onPress={() => {
                                                    // Use Linking to open URL
                                                    import('react-native').then(({ Linking }) => {
                                                        Linking.openURL(h.link);
                                                    }).catch(err => console.error("Couldn't load page", err));
                                                }}
                                            >
                                                <Text style={{ color: '#fff', fontWeight: 'bold' }}>{h.name}</Text>
                                                <Text style={{ color: '#00f2ff', fontSize: 12, marginTop: 4 }}>Open Maps →</Text>
                                            </Pressable>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}
                        </View>
                    ))
                )}
            </ScrollView>

            <View style={styles.languageArea}>
                <Text style={styles.languageLabel}>Select Language:</Text>
                <Pressable
                    style={styles.languageButton}
                    onPress={() => setDropdownOpen(!dropdownOpen)}
                >
                    <Text style={styles.languageButtonText}>
                        {LANG_MAP[language]?.name || "Select Language"}
                    </Text>
                </Pressable>

                {dropdownOpen && (
                    <View style={styles.languageDropdown}>
                        {Object.entries(LANG_MAP).map(([key, val]) => (
                            <Pressable
                                key={key}
                                style={styles.languageOption}
                                onPress={() => {
                                    setLanguage(key);
                                    setDropdownOpen(false);
                                }}
                            >
                                <Text style={styles.languageOptionText}>{val.name}</Text>
                            </Pressable>
                        ))}
                    </View>
                )}
            </View>

            <View style={styles.bottomArea}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>

                    <TextInput
                        value={manualInput}
                        onChangeText={setManualInput}
                        placeholder="Type Instead..."
                        placeholderTextColor="#9ca3af"
                        onSubmitEditing={() => {
                            if (manualInput.trim()) {
                                processManualText(manualInput);
                                setManualInput("");
                            }
                        }}
                        style={[styles.inputContainer, { flex: 1 }]}
                    />
                    <Pressable
                        style={{
                            backgroundColor: manualInput.trim() ? '#2563eb' : '#334155',
                            paddingHorizontal: 16,
                            paddingVertical: 10,
                            borderRadius: 12,
                            justifyContent: 'center',
                            alignItems: 'center',
                            marginLeft: 8
                        }}
                        onPress={() => {
                            if (manualInput.trim()) {
                                processManualText(manualInput);
                                setManualInput("");
                            }
                        }}
                        disabled={!manualInput.trim()}
                    >
                        <Text style={{ color: manualInput.trim() ? 'white' : '#94a3b8', fontWeight: 'bold' }}>Send</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.micButton, sessionStarted && styles.micButtonRecording]}
                        disabled={true}
                    >
                        <SvgMic size={32} color={sessionStarted ? "#ffffff" : "#7dd3fc"} />
                    </Pressable>

                </View>
            </View>
            <StatusBar style="light" />
        </LinearGradient>
    );
}