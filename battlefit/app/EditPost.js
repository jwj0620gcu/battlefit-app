import { useState } from "react";
import { View, TextInput, Button, Text } from "react-native";
import axios from "axios";
import { API_URL } from "../constants/api";
import { useLocalSearchParams, router } from "expo-router"; // ★ expo-router 방식

export default function EditPostScreen() {

    // React Navigation 대신 expo-router 방식 사용
    const { post } = useLocalSearchParams();
    const parsed = JSON.parse(post);

    const [exerciseType, setExerciseType] = useState(parsed.exercise_type);
    const [duration, setDuration] = useState(parsed.duration);
    const [text, setText] = useState(parsed.text);

    const handleUpdate = async () => {
        try {
            await axios.put(`${API_URL}/posts/${parsed.id}`, {
                exercise_type: exerciseType,
                duration,
                text
            });

            alert("수정 완료!");
            router.back();  // ← navigation.goBack() 대체
        } catch (e) {
            console.log("❌ 수정 실패:", e);
        }
    };

    return (
        <View style={{ padding: 20 }}>
            <Text>운동 종류</Text>
            <TextInput
                value={exerciseType}
                onChangeText={setExerciseType}
                style={{ borderWidth: 1, marginBottom: 10 }}
            />

            <Text>운동 시간</Text>
            <TextInput
                value={duration}
                onChangeText={setDuration}
                style={{ borderWidth: 1, marginBottom: 10 }}
            />

            <Text>설명</Text>
            <TextInput
                value={text}
                onChangeText={setText}
                style={{ borderWidth: 1, marginBottom: 10 }}
            />

            <Button title="저장" onPress={handleUpdate} />
        </View>
    );
}
