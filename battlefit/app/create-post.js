import {
    View,
    Text,
    StyleSheet,
    Image,
    TextInput,
    TouchableOpacity,
    ScrollView
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://192.168.35.10:3000";

// 한글 → 영문 코드 변환 버전
const EXERCISE_TYPES = [
    { label: "헬스", value: "health" },
    { label: "크로스핏", value: "crossfit" },
    { label: "런닝", value: "running" },
    { label: "축구", value: "soccer" },
    { label: "필라테스", value: "pilates" },
    { label: "기타", value: "etc" },
];

const DURATIONS = [
    { label: "15분", value: "15m" },
    { label: "30분", value: "30m" },
    { label: "1시간", value: "1h" },
    { label: "2시간", value: "2h" },
    { label: "2시간 초과", value: "2h_plus" },
];

export default function CreatePostScreen() {
    const router = useRouter();

    const [image, setImage] = useState(null);
    const [text, setText] = useState("");
    const [exerciseType, setExerciseType] = useState(EXERCISE_TYPES[0]);
    const [duration, setDuration] = useState(DURATIONS[1]);

    // 이미지 선택
    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    // 게시글 업로드
    const handlePost = async () => {
        try {
            const storedUser = await AsyncStorage.getItem("loginUser");
            const token = await AsyncStorage.getItem("token");

            if (!storedUser || !token) {
                alert("로그인이 필요합니다!");
                return;
            }

            const user = JSON.parse(storedUser);
            const user_id = user.id;

            const formData = new FormData();
            formData.append("user_id", user_id);  // ★ 반드시 추가!!
            formData.append("text", text);
            formData.append("exercise_type", exerciseType.value);
            formData.append("duration", duration.value);

            if (image) {
                formData.append("image", {
                    uri: image,
                    name: "upload.jpg",
                    type: "image/jpeg",
                });
            }

            const res = await fetch(`${API_URL}/posts`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                },
                body: formData,
            });

            if (!res.ok) {
                const msg = await res.text();
                console.log("Upload Error:", msg);
                alert("업로드 실패: " + msg);
                return;
            }

            alert("게시물이 업로드되었습니다!");
            router.push("/");

        } catch (error) {
            console.log("Post Error:", error);
            alert("업로드 중 오류 발생");
        }
    };


    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* 이미지 선택 */}
                <TouchableOpacity onPress={pickImage}>
                    {image ? (
                        <Image source={{ uri: image }} style={styles.previewImg} />
                    ) : (
                        <View style={styles.previewPlaceholder}>
                            <Ionicons name="camera" size={40} color="#777" />
                            <Text style={{ color: "#777" }}>Upload Image</Text>
                        </View>
                    )}
                </TouchableOpacity>

                {/* 운동 종류 */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>운동 종류</Text>
                    <View style={styles.tagsContainer}>
                        {EXERCISE_TYPES.map((type) => (
                            <TouchableOpacity
                                key={type.value}
                                style={[
                                    styles.tagButton,
                                    exerciseType.value === type.value &&
                                    styles.selectedTagButton,
                                ]}
                                onPress={() => setExerciseType(type)}
                            >
                                <Text
                                    style={[
                                        styles.tagText,
                                        exerciseType.value === type.value &&
                                        styles.selectedTagText,
                                    ]}
                                >
                                    {type.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* 운동 시간 */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>운동 시간</Text>
                    <View style={styles.tagsContainer}>
                        {DURATIONS.map((d) => (
                            <TouchableOpacity
                                key={d.value}
                                style={[
                                    styles.tagButton,
                                    duration.value === d.value &&
                                    styles.selectedTagButton,
                                ]}
                                onPress={() => setDuration(d)}
                            >
                                <Text
                                    style={[
                                        styles.tagText,
                                        duration.value === d.value &&
                                        styles.selectedTagText,
                                    ]}
                                >
                                    {d.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* 텍스트 */}
                <TextInput
                    placeholder="Description"
                    placeholderTextColor="#999"
                    style={styles.textInput}
                    multiline
                    value={text}
                    onChangeText={setText}
                />

                {/* POST 버튼 */}
                <TouchableOpacity style={styles.postBtn} onPress={handlePost}>
                    <Text style={styles.postText}>POST</Text>
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: "#F7F6F2" },
    previewImg: { width: "100%", height: 250, borderRadius: 15, marginBottom: 20 },
    previewPlaceholder: {
        width: "100%",
        height: 250,
        backgroundColor: "#EEE",
        borderRadius: 15,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
    },
    sectionContainer: { marginBottom: 20 },
    sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10, color: "#333" },
    tagsContainer: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    tagButton: {
        backgroundColor: "#E0E0E0",
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#D0D0D0",
    },
    selectedTagButton: { backgroundColor: "#2C72C9", borderColor: "#2C72C9" },
    tagText: { color: "#555", fontWeight: "500" },
    selectedTagText: { color: "white" },
    textInput: {
        backgroundColor: "white",
        borderRadius: 12,
        padding: 15,
        height: 120,
        textAlignVertical: "top",
        marginBottom: 20,
    },
    postBtn: {
        backgroundColor: "#2C72C9",
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 10,
    },
    postText: { color: "white", fontWeight: "bold", fontSize: 16 },
});
