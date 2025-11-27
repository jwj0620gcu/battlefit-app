import { View, Text, TextInput, StyleSheet, Image, TouchableOpacity, ScrollView } from "react-native";
import { useState } from "react";
import axios from "axios";
import { API_URL } from "../constants/api";
import { getImageUrl } from "../constants/getImageUrl";
import { useRouter } from "expo-router";

export default function SearchPage() {
    const [keyword, setKeyword] = useState("");
    const [results, setResults] = useState([]);
    const router = useRouter();


    const handleSearch = async () => {
        if (!keyword.trim()) return;

        try {
            const res = await axios.get(`${API_URL}/users/search?keyword=${keyword}`);
            setResults(res.data);
        } catch (err) {
            console.log("❌ Search error:", err);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>사용자 검색</Text>

            <TextInput
                style={styles.input}
                placeholder="닉네임 또는 이름"
                value={keyword}
                onChangeText={setKeyword}
                onSubmitEditing={handleSearch}
            />

            {results.map(user => (
                <TouchableOpacity
                    key={user.id}
                    style={styles.userCard}
                    onPress={() => router.push(`/user-posts?userId=${user.id}`)}
                >
                    <Image source={{ uri: getImageUrl(user.profile_img) }} style={styles.avatar} />
                    <View>
                        <Text style={styles.username}>{user.username}</Text>
                        <Text style={styles.email}>{user.email}</Text>
                    </View>
                </TouchableOpacity>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20 },
    title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 20,
    },
    userCard: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderColor: "#eee",
    },
    avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 15 },
    username: { fontSize: 16, fontWeight: "bold" },
    email: { fontSize: 14, color: "#666" },
});
