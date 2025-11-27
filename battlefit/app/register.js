import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    Image,
    KeyboardAvoidingView,
    ScrollView,
    Platform
} from "react-native";
import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";

const API_URL = "http://192.168.35.10:3000";
const TAGS = ["헬스", "런닝", "요가", "필라테스", "자전거", "수영"];

export default function RegisterScreen() {
    const router = useRouter();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [description, setDescription] = useState("");
    const [profileImg, setProfileImg] = useState(null);
    const [selectedTags, setSelectedTags] = useState([]);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 1
        });
        if (!result.canceled) {
            setProfileImg(result.assets[0].uri);
        }
    };

    const toggleTag = (tag) => {
        if (selectedTags.includes(tag)) {
            setSelectedTags(selectedTags.filter(t => t !== tag));
        } else {
            setSelectedTags([...selectedTags, tag]);
        }
    };

    const handleRegister = async () => {
        try {
            const formData = new FormData();
            formData.append("username", username);
            formData.append("password", password);
            formData.append("name", name);
            formData.append("email", email);
            formData.append("description", description);
            formData.append("favorite_tags", selectedTags.join(","));

            if (profileImg) {
                formData.append("profile_img", {
                    uri: profileImg,
                    name: "profile.jpg",
                    type: "image/jpeg"
                });
            }

            const res = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                alert(`회원가입 실패: ${data.error || "Unknown error"}`);
                return;
            }

            alert("회원가입 완료!");
            router.push("/login");

        } catch (err) {
            alert("회원가입 중 오류 발생: " + err.message);
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={80}   // iOS 상단바 높이 보정
        >
            <ScrollView
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
                <TouchableOpacity onPress={pickImage} style={styles.profileCircle}>
                    {profileImg ? (
                        <Image source={{ uri: profileImg }} style={styles.profileImg} />
                    ) : (
                        <Text>프로필 선택</Text>
                    )}
                </TouchableOpacity>

                <TextInput
                    placeholder="아이디"
                    style={styles.input}
                    value={username}
                    onChangeText={setUsername}
                    placeholderTextColor="#999"
                />

                <TextInput
                    placeholder="비밀번호"
                    secureTextEntry
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    placeholderTextColor="#999"
                />

                <TextInput
                    placeholder="닉네임"
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholderTextColor="#999"
                />

                <TextInput
                    placeholder="이메일"
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholderTextColor="#999"
                    keyboardType="email-address"
                />

                <TextInput
                    placeholder="자기소개"
                    style={[styles.input, { height: 90 }]}
                    multiline
                    value={description}
                    onChangeText={setDescription}
                    placeholderTextColor="#999"
                />

                <Text style={styles.tagLabel}>좋아하는 운동</Text>

                <View style={styles.tagContainer}>
                    {TAGS.map(tag => (
                        <TouchableOpacity
                            key={tag}
                            style={[
                                styles.tag,
                                selectedTags.includes(tag) && styles.selectedTag
                            ]}
                            onPress={() => toggleTag(tag)}
                        >
                            <Text style={[
                                styles.tagText,
                                selectedTags.includes(tag) && styles.selectedTagText
                            ]}>
                                {tag}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <TouchableOpacity style={styles.btn} onPress={handleRegister}>
                    <Text style={styles.btnText}>회원가입</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        paddingBottom: 120, // 버튼 여유 공간 (아이폰 키보드 대비)
    },
    input: {
        backgroundColor: "#eee",
        padding: 15,
        borderRadius: 10,
        marginBottom: 10
    },
    profileCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: "#ddd",
        justifyContent: "center",
        alignItems: "center",
        alignSelf: "center",
        marginBottom: 20
    },
    profileImg: { width: "100%", height: "100%", borderRadius: 50 },
    tagLabel: { fontSize: 16, marginVertical: 10, fontWeight: "bold" },
    tagContainer: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    tag: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: "#ccc",
        borderRadius: 20,
    },
    selectedTag: { backgroundColor: "#2C72C9" },
    tagText: { color: "#444" },
    selectedTagText: { color: "white" },
    btn: {
        backgroundColor: "#2C72C9",
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 20
    },
    btnText: { color: "white", fontWeight: "bold", fontSize: 16 }
});
