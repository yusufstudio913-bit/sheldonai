import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, ScrollView } from "react-native";

/* =========================
   FIREBASE (TEK DOSYA)
========================= */
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  doc,
  updateDoc,
  increment
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBxnLRNz8Zku6x4R6jaF9WIbsOZE9M8Zyo",
  authDomain: "yusufstudio18shopier.firebaseapp.com",
  databaseURL: "https://yusufstudio18shopier-default-rtdb.firebaseio.com",
  projectId: "yusufstudio18shopier",
  storageBucket: "yusufstudio18shopier.firebasestorage.app",
  messagingSenderId: "816968364738",
  appId: "1:816968364738:web:b454937478725d68aa815b"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/* =========================
   APP
========================= */
export default function App() {
  const [input, setInput] = useState("");
  const [questions, setQuestions] = useState([]);

  /* -------------------------
     LOAD QUESTIONS
  ------------------------- */
  async function loadQuestions() {
    const q = query(
      collection(db, "questions"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    setQuestions(
      snap.docs.map(d => ({ id: d.id, ...d.data() }))
    );
  }

  useEffect(() => {
    loadQuestions();
  }, []);

  /* -------------------------
     FAKE AI (DEMO)
  ------------------------- */
  function generateAIAnswer(question) {
    return "🤖 AI cevabı (demo): " + question;
  }

  /* -------------------------
     ADD QUESTION + ANSWER
  ------------------------- */
  async function addQuestion() {
    if (!input) return;

    const answer = generateAIAnswer(input);

    await addDoc(collection(db, "questions"), {
      text: input,
      answer: answer,
      likes: 0,
      createdAt: serverTimestamp()
    });

    setInput("");
    loadQuestions();
  }

  /* -------------------------
     LIKE
  ------------------------- */
  async function likeQuestion(id) {
    const ref = doc(db, "questions", id);
    await updateDoc(ref, {
      likes: increment(1)
    });
    loadQuestions();
  }

  /* =========================
     UI
  ========================= */
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: "bold" }}>
        Sheldon AI – Sorular
      </Text>

      <TextInput
        placeholder="Sorunu yaz…"
        value={input}
        onChangeText={setInput}
        style={{
          borderWidth: 1,
          padding: 10,
          marginVertical: 10
        }}
      />

      <Button title="Soruyu Ekle" onPress={addQuestion} />

      <ScrollView style={{ marginTop: 20 }}>
        {questions.map(q => (
          <View
            key={q.id}
            style={{
              marginBottom: 20,
              padding: 10,
              borderWidth: 1
            }}
          >
            <Text>❓ {q.text}</Text>
            <Text style={{ marginTop: 6 }}>
              🤖 {q.answer}
            </Text>

            <Button
              title={`👍 ${q.likes || 0}`}
              onPress={() => likeQuestion(q.id)}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}