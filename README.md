# BattleFit – Workout Challenge SNS App

운동 기록을 SNS처럼 쉽게 공유하고, 챌린지 기반으로 동기부여를 높여주는 모바일 앱
## DEMO VIDEO
[![BattleFit Demo](https://img.youtube.com/vi/wjqjvrCzoUI/0.jpg)](https://youtube.com/shorts/wjqjvrCzoUI)
## DB Schema
<img width="957" height="656" alt="KakaoTalk_Photo_2025-12-02-12-27-23" src="https://github.com/user-attachments/assets/e8d5d5b3-423e-47a7-8e16-61209f473188" />

## Overview

BattleFit은 사용자들이 운동 기록을 SNS 형태로 공유하고, 좋아요·댓글·팔로우 등 상호작용을 통해 지속적인 운동 습관을 형성할 수 있도록 설계된 운동 SNS 앱입니다.
친숙한 인스타그램 UI에 운동 기록 / 챌린지 포맷 / 운동 태그 추천 기능을 결합했습니다.

본 프로젝트는

React Native(Expo) 를 사용한 모바일 프론트엔드

Node.js + Express 기반 REST API

MySQL 기반 데이터베이스
로 구성됩니다.

## Features
 회원가입  로그인 (Authentication)

사용자 ID 중복 체크

비밀번호 해싱 저장 (bcrypt)

JWT 기반 인증 처리

로그인 후 사용자 정보 불러오기

✔ 게시글 업로드 (Workout Post)

운동 내용(text) 작성

운동 종류(exercise_type) 선택

운동 시간(duration) 기록

이미지 업로드(image_url)

최신순 피드 조회

✔ 좋아요 & 댓글 기능

게시물 좋아요 (중복 방지 UNIQUE(post_id, user_id))

댓글 작성/조회 기능

✔ 프로필 페이지

프로필 이미지

닉네임(name)

이메일(email)

자기소개(description)

좋아하는 운동 태그(favorite_tags)

해당 유저가 작성한 게시물 목록


## 🏛 Architecture
[React Native App]
     ↓ (Axios)
[Node.js + Express API Server]
     ↓ (MySQL Query)
[MySQL Database]


백엔드는 사용자 입력을 검증한 뒤 MySQL에 저장하고,
앱은 REST API를 호출하여 데이터를 렌더링합니다.

## 🔧 Tech Stack
Frontend

React Native (Expo)

Axios

React Navigation

Backend

Node.js

Express

bcrypt (비밀번호 해싱)

JSON Web Token (JWT)

Multer (이미지 업로드)

Database

MySQL

Sequelize 또는 mysql2 (사용자가 선택한 라이브러리)


챌린지 랭킹 페이지
