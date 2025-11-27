import {
    View,
    Text,
    StyleSheet,
    Image,
    FlatList,
    TouchableOpacity,
    ActivityIndicator
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState, useCallback } from "react";
import { API_URL } from "../constants/api";
import { getImageUrl } from "../constants/getImageUrl";

const EXERCISE_TYPE_LABELS = {
    health: "헬스",
    crossfit: "크로스핏",
    running: "런닝",
    soccer: "축구",
    pilates: "필라테스",
    etc: "기타",
};

const DURATION_LABELS = {
    "15m": "15분",
    "30m": "30분",
    "1h": "1시간",
    "2h": "2시간",
    "2h_plus": "2시간 초과",
};

export default function HomeScreen() {
    const router = useRouter();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [user, setUser] = useState(null);

    /** 정렬 기능 상태 */
    const [sortOrder, setSortOrder] = useState("latest"); // latest | oldest
    const [showSortMenu, setShowSortMenu] = useState(false);

    /** 로그인 유저 로딩 */
    useEffect(() => {
        const loadUser = async () => {
            const stored = await AsyncStorage.getItem("loginUser");
            if (stored) setUser(JSON.parse(stored));
        };
        loadUser();
    }, []);

    /** 정렬 함수 */
    const sortPosts = (list, order) => {
        return [...list].sort((a, b) => {
            return order === "latest"
                ? new Date(b.created_at) - new Date(a.created_at)
                : new Date(a.created_at) - new Date(b.created_at);
        });
    };

    /** 로그아웃 */
    const handleLogout = async () => {
        await AsyncStorage.removeItem("token");
        await AsyncStorage.removeItem("loginUser");
        setUser(null);
        router.replace("/login");
    };

    /** 좋아요 */
    const handleLike = async (post_id) => {
        const token = await AsyncStorage.getItem("token");
        if (!token) {
            alert("로그인이 필요합니다!");
            return;
        }

        setPosts(prev =>
            prev.map(p =>
                p.id === post_id
                    ? {
                        ...p,
                        is_liked: p.is_liked ? 0 : 1,
                        like_count: p.is_liked ? p.like_count - 1 : p.like_count + 1
                    }
                    : p
            )
        );

        await fetch(`${API_URL}/likes/${post_id}`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` }
        });
    };

    /** 댓글 이동 */
    const handleComment = (post_id) => {
        router.push(`/comment?post_id=${post_id}`);
    };

    /** 게시물 로드 */
    const loadPosts = useCallback(async () => {
        !refreshing && setLoading(true);

        try {
            const res = await fetch(`${API_URL}/posts`);
            const data = await res.json();
            setPosts(sortPosts(data, sortOrder));
        } catch (error) {
            console.error("Error loading posts:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [refreshing, sortOrder]);

    useEffect(() => {
        loadPosts();
    }, []);

    /** 정렬 옵션 변경 시 즉시 적용 */
    useEffect(() => {
        setPosts(prev => sortPosts(prev, sortOrder));
    }, [sortOrder]);

    const onRefresh = () => {
        setRefreshing(true);
        loadPosts();
    };

    /** 개별 게시물 렌더링 */
    const renderPost = ({ item: post }) => (
        <View style={styles.card}>
            <View style={styles.profileRow}>
                <TouchableOpacity
                    onPress={() => router.push(`/user-posts?userId=${post.user_id}`)}
                >
                    <Image
                        source={{ uri: getImageUrl(post.user_profile_img) }}
                        style={styles.profileImg}
                    />
                </TouchableOpacity>

                <View>
                    <TouchableOpacity
                        onPress={() => router.push(`/user-posts?userId=${post.user_id}`)}
                    >
                        <Text style={styles.profileName}>{post.username}</Text>
                    </TouchableOpacity>

                    <Text style={styles.timeText}>
                        {new Date(post.created_at).toLocaleString()}
                    </Text>
                </View>
            </View>

            <Text style={styles.postText}>{post.text}</Text>

            <View style={styles.tagsContainer}>
                <View style={styles.tag}>
                    <Text style={styles.tagText}>
                        {EXERCISE_TYPE_LABELS[post.exercise_type]}
                    </Text>
                </View>
                <View style={styles.tag}>
                    <Text style={styles.tagText}>
                        {DURATION_LABELS[post.duration]}
                    </Text>
                </View>
            </View>

            {post.image_url && (
                <Image
                    source={{ uri: getImageUrl(post.image_url) }}
                    style={styles.postImg}
                />
            )}

            <View style={styles.bottomRow}>
                <TouchableOpacity onPress={() => handleLike(post.id)}>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <Ionicons
                            name={post.is_liked ? "heart" : "heart-outline"}
                            size={25}
                            color={post.is_liked ? "#e74c3c" : "#444"}
                        />
                        <Text style={[styles.iconText, { marginLeft: 4, marginRight: 10 }]}>
                            {post.like_count}
                        </Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => handleComment(post.id)}>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <Ionicons name="chatbubble-outline" size={23} color="#444" />
                        <Text style={[styles.iconText, { marginLeft: 4 }]}>
                            {post.comment_count}
                        </Text>
                    </View>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>

            {/* 🔥 헤더 */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Text style={styles.headerTitle}>피드</Text>

                    <TouchableOpacity
                        style={styles.headerBtn}
                        onPress={() => router.push("/search")}
                    >
                        <Text style={styles.headerBtnText}>Search</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.headerBtn}
                        onPress={() => router.push("/trend")}
                    >
                        <Text style={styles.headerBtnText}>Trend</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.headerRight}>
                    {user ? (
                        <>
                            <TouchableOpacity onPress={() => router.push("/profile")}>
                                <Image
                                    source={{ uri: getImageUrl(user.profile_img) }}
                                    style={styles.profileIcon}
                                />
                            </TouchableOpacity>

                            <TouchableOpacity onPress={handleLogout}>
                                <Text style={styles.logoutText}>로그아웃</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <TouchableOpacity onPress={() => router.push("/login")}>
                                <Text style={styles.loginText}>로그인</Text>
                            </TouchableOpacity>

                            <TouchableOpacity onPress={() => router.push("/register")}>
                                <Text style={styles.signupText}>회원가입</Text>
                            </TouchableOpacity>
                        </>
                    )}

                    <TouchableOpacity
                        style={styles.createBtn}
                        onPress={() => router.push("/create-post")}
                    >
                        <Ionicons name="add-circle" size={34} color="#2C72C9" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* 🔥 정렬 메뉴 (헤더 바로 아래) */}
            <View style={styles.sortBox}>
                <TouchableOpacity onPress={() => setShowSortMenu(!showSortMenu)}>
                    <Text style={styles.sortBtn}>
                        {sortOrder === "latest" ? "최신순 ▼" : "오래된 순 ▼"}
                    </Text>
                </TouchableOpacity>

                {showSortMenu && (
                    <View style={styles.sortDropdown}>
                        <TouchableOpacity
                            onPress={() => {
                                setSortOrder("latest");
                                setShowSortMenu(false);
                            }}
                        >
                            <Text style={styles.sortItem}>최신순</Text>
                        </TouchableOpacity>

                        <View style={styles.sortDivider} />

                        <TouchableOpacity
                            onPress={() => {
                                setSortOrder("oldest");
                                setShowSortMenu(false);
                            }}
                        >
                            <Text style={styles.sortItem}>오래된 순</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            {/* 🔥 게시물 목록 */}
            {loading ? (
                <ActivityIndicator style={{ marginTop: 20 }} size="large" />
            ) : (
                <FlatList
                    data={posts}
                    renderItem={renderPost}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContent}
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                />
            )}
        </SafeAreaView>
    );
}

/* 스타일 */
const styles = StyleSheet.create({
    container: { flex: 1 },

    /* 헤더 */
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: "white",
        borderBottomWidth: 1,
        borderBottomColor: "#ddd",
    },

    headerLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },

    headerRight: {
        flexDirection: "row",
        alignItems: "center",
        gap: 15,
    },

    headerTitle: {
        fontSize: 22,
        fontWeight: "bold",
    },

    headerBtn: {
        backgroundColor: "#ECECEC",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 6,
    },

    headerBtnText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
    },

    profileIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#ccc",
    },

    logoutText: {
        color: "red",
        fontSize: 14,
        fontWeight: "bold",
    },

    /* 정렬 메뉴 */
    sortBox: {
        marginTop: 5,
        paddingHorizontal: 20,
    },

    sortBtn: {
        backgroundColor:"#ECECEC",
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        fontSize: 14,
        fontWeight: "600",
        marginTop:8,
    },

    sortDropdown: {
        flexDirection: "row",
        marginTop: 8,
        backgroundColor: "white",
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 8,
        elevation: 5,
        zIndex: 999,
    },

    sortItem: {
        fontSize: 14,
        paddingHorizontal: 8,
        fontWeight: "600",
    },

    sortDivider: {
        width: 1,
        height: 20,
        backgroundColor: "#ccc",
        marginHorizontal: 10,
    },

    /* 게시물 카드 */
    listContent: { paddingBottom: 120 },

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

    tagsContainer: { flexDirection: "row", gap: 8, marginBottom: 10 },

    tag: {
        backgroundColor: "#E8E8E8",
        borderRadius: 8,
        paddingVertical: 5,
        paddingHorizontal: 10,
    },

    tagText: { color: "#555", fontWeight: "600", fontSize: 12 },

    postImg: { width: "100%", height: 250, borderRadius: 10, marginTop: 10 },

    bottomRow: {
        flexDirection: "row",
        marginTop: 12,
        paddingHorizontal: 5,
    },

    iconText: { fontSize: 14, color: "#444", fontWeight: "600" },
});
