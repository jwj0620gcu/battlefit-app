import {
    View, Text, StyleSheet, Image, ScrollView,
    TouchableOpacity
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";

const API_URL = "http://192.168.45.86:3000";

export default function HomeScreen() {
    const router = useRouter();
    const [posts, setPosts] = useState([]);

    // 📌 DB에서 게시물 가져오기
    const loadPosts = async () => {
        try {
            const res = await fetch(`${API_URL}/posts`);
            if (!res.ok) {
                throw new Error("Failed to fetch posts");
            }
            const data = await res.json();
            console.log("Fetched posts:", JSON.stringify(data, null, 2));
            setPosts(data);
        } catch (error) {
            console.error("Error loading posts:", error);
        }
    };

    useEffect(() => {
        loadPosts();
    }, []);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView>

                <Text style={styles.title}>Home</Text>

                {/* --- Feed --- */}
                {posts.map((post) => (
                    <View key={post.id} style={styles.card}>
                        <View style={styles.profileRow}>
                            <Image
                                source={{ uri: post.profile_img }}
                                style={styles.profileImg}
                            />
                            <View>
                                <Text style={styles.profileName}>{post.username}</Text>
                                <Text style={styles.timeText}>just now</Text>
                            </View>
                        </View>

                        <Text style={styles.postText}>{post.text}</Text>

                        <View style={styles.tagsContainer}>
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>{post.exercise_type}</Text>
                            </View>
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>{post.duration}</Text>
                            </View>
                        </View>

                        {post.image_url && (
                            <Image
                                source={{ uri: `${API_URL}${post.image_url}` }}
                                style={styles.postImg}
                            />
                        )}
                    </View>
                ))}

            </ScrollView>

            {/* Create Post Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => router.push("/create-post")}
            >
                <Ionicons name="add" size={30} color="white" />
            </TouchableOpacity>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F7F6F2" },
    title: { fontSize: 28, fontWeight: "bold", marginLeft: 20, marginTop: 10 },

    card: {
        backgroundColor: "white",
        marginHorizontal: 20,
        marginTop: 10,
        borderRadius: 15,
        padding: 15,
    },
    profileRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
    profileImg: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
    profileName: { fontWeight: "bold", fontSize: 16 },
    timeText: { color: "#777", fontSize: 12 },

    postText: { marginVertical: 5, fontSize: 15, marginBottom: 10 },
    postImg: { width: "100%", height: 250, borderRadius: 10, marginTop: 10 },

    tagsContainer: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 10,
    },
    tag: {
        backgroundColor: "#E8E8E8",
        borderRadius: 8,
        paddingVertical: 5,
        paddingHorizontal: 10,
    },
    tagText: {
        color: "#555",
        fontWeight: "600",
        fontSize: 12,
    },

    fab: {
        position: "absolute",
        bottom: 30,
        right: 30,
        backgroundColor: "#2C72C9",
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: "center",
        alignItems: "center",
    }
});
