import { View, Text, Image, StyleSheet, Button, ScrollView } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import axios from "axios";
import { getImageUrl } from "../constants/getImageUrl";
import { API_URL } from "../constants/api";
import { router } from "expo-router";

export default function Profile() {
    const [user, setUser] = useState(null);
    const [myPosts, setMyPosts] = useState([]);

    /* -----------------------------------------
       1) 로그인한 유저 정보 불러오기
    ----------------------------------------- */
    useEffect(() => {
        const load = async () => {
            const stored = await AsyncStorage.getItem("loginUser");
            console.log("📌 [Profile] 저장된 loginUser RAW:", stored);

            if (stored) {
                const parsed = JSON.parse(stored);
                console.log("📌 [Profile] 파싱된 user:", parsed);
                console.log("📌 [Profile] user.id 타입:", typeof parsed.id, parsed.id);
                setUser(parsed);
            }
        };
        load();
    }, []);

    /* -----------------------------------------
       2) 특정 유저 게시글 불러오기
    ----------------------------------------- */
    useEffect(() => {
        if (!user) {
            console.log("⏳ user가 아직 없음 → 게시글 요청 안함");
            return;
        }

        const fetchMyPosts = async () => {
            try {
                const userId = Number(user.id);
                const url = `${API_URL}/posts/user/${userId}`;

                console.log("📡 [Profile] 요청 URL =", url);

                const res = await axios.get(url);

                console.log("📥 [Profile] 받아온 게시글 개수:", res.data.length);

                setMyPosts(res.data);
            } catch (err) {
                console.log("❌ [Profile] 유저 게시글 불러오기 실패:", err);
            }
        };

        fetchMyPosts();
    }, [user]);


    /* -----------------------------------------
       3) 게시글 삭제
    ----------------------------------------- */
    const handleDelete = async (postId) => {
        try {
            console.log("🗑 삭제 요청:", `${API_URL}/posts/${postId}`);

            await axios.delete(`${API_URL}/posts/${postId}`);

            setMyPosts(prev => prev.filter(p => p.id !== postId));
        } catch (err) {
            console.log("❌ 삭제 실패:", err);
        }
    };

    /* -----------------------------------------
       4) 로딩 중
    ----------------------------------------- */
    if (!user) return <Text>Loading...</Text>;

    /* -----------------------------------------
       5) 렌더링
    ----------------------------------------- */
    return (
        <ScrollView style={{ flex: 1 }}>
            <View style={styles.container}>
                {/* 프로필 이미지 */}
                <Image
                    source={{ uri: getImageUrl(user.profile_img) }}
                    style={styles.profileImg}
                />

                <Text style={styles.name}>{user.username}</Text>

                {user.email && <Text style={styles.email}>{user.email}</Text>}
                {user.description && (
                    <Text style={styles.description}>{user.description}</Text>
                )}

                <Text style={styles.postTitle}>내가 작성한 게시글</Text>

                {myPosts.length === 0 ? (
                    <Text style={{ marginTop: 10 }}>작성한 게시글이 없습니다.</Text>
                ) : (
                    myPosts.map((post) => (
                        <View key={post.id} style={styles.postBox}>
                            <Text style={styles.postText}>{post.text}</Text>
                            <Text style={styles.postMeta}>
                                운동 종류: {post.exercise_type} | 시간: {post.duration}
                            </Text>

                            <View style={styles.buttonRow}>
                                <Button
                                    title="수정"
                                    onPress={() => {
                                        console.log("✏️ EditPost로 이동:", post);
                                        router.push({
                                            pathname: "/EditPost",
                                            params: { post: JSON.stringify(post) }
                                        });
                                    }}
                                />

                                <Button
                                    title="삭제"
                                    color="red"
                                    onPress={() => handleDelete(post.id)}
                                />
                            </View>
                        </View>
                    ))
                )}
            </View>
        </ScrollView>
    );
}

/* -----------------------------------------
   스타일
----------------------------------------- */
const styles = StyleSheet.create({
    container: { flex: 1, alignItems: "center", paddingTop: 60, paddingBottom: 40 },
    profileImg: {
        width: 140,
        height: 140,
        borderRadius: 70,
        borderWidth: 2,
        borderColor: "#ccc"
    },
    name: {
        marginTop: 20,
        fontSize: 20,
        fontWeight: "bold"
    },
    email: {
        marginTop: 10,
        fontSize: 16,
        color: "#555"
    },
    description: {
        marginTop: 10,
        fontSize: 15,
        color: "#777",
        paddingHorizontal: 30,
        textAlign: "center"
    },
    postTitle: {
        marginTop: 40,
        fontSize: 18,
        fontWeight: "bold"
    },
    postBox: {
        width: "90%",
        marginTop: 20,
        padding: 15,
        backgroundColor: "#f5f5f5",
        borderRadius: 8
    },
    postText: { fontSize: 16, marginBottom: 8 },
    postMeta: { color: "#666", marginBottom: 10 },
    buttonRow: {
        flexDirection: "row",
        justifyContent: "space-between"
    }
});
