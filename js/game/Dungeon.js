/**
 * Team B: 던전 시스템
 * 층 생성, 방 관리, 보스 관리
 */

import { CONFIG } from '../data/config.js';
import { Monster } from './Monster.js';
import { MONSTER_TEMPLATES } from '../data/monsters.js';

export class Dungeon {
    constructor() {
        this.currentFloor = 1;
        this.rooms = [];          // 현재 층의 방 목록
        this.currentRoomIndex = 0;
        this.state = 'exploring'; // 'exploring' | 'combat' | 'boss' | 'clear'
    }

    // 층 생성
    generateFloor(floorNumber) {
        this.currentFloor = floorNumber;
        const roomCount = 3 + Math.floor(floorNumber / 3); // 층↑ → 방↑
        this.rooms = [];

        for (let i = 0; i < roomCount; i++) {
            const isBoss = (i === roomCount - 1) && (floorNumber % 5 === 0);
            this.rooms.push({
                type: isBoss ? 'boss' : 'monster',
                monster: this.generateMonster(floorNumber, isBoss),
                cleared: false,
                x: i * 150, // 방의 X 위치 (상대적)
            });
        }
        this.currentRoomIndex = 0;
    }

    // 몬스터 생성
    generateMonster(floor, isBoss) {
        const scale = Math.pow(CONFIG.BALANCE.MONSTER_SCALE_PER_FLOOR, floor - 1);
        const template = this.pickMonsterTemplate(floor, isBoss);

        const monster = new Monster(
            template.name,
            Math.floor(template.hp * scale * (isBoss ? CONFIG.BALANCE.BOSS_MULTIPLIER : 1)),
            Math.floor(template.atk * scale * (isBoss ? CONFIG.BALANCE.BOSS_MULTIPLIER : 1)),
            Math.floor(template.def * scale * (isBoss ? 2 : 1)),
            template.drops,
            isBoss
        );
        return monster;
    }

    // 층에 맞는 몬스터 템플릿 선택
    pickMonsterTemplate(floor, isBoss) {
        let candidates;

        if (isBoss) {
            // 보스: floors 배열이 [floor, floor] 형태 (정확히 이 층)
            candidates = MONSTER_TEMPLATES.filter(t =>
                t.isBoss && t.floors[0] === floor && t.floors[1] === floor
            );
        } else {
            // 일반 몬스터: floor가 floors 범위에 포함
            candidates = MONSTER_TEMPLATES.filter(t =>
                !t.isBoss && t.floors[0] <= floor && floor <= t.floors[1]
            );
        }

        // 후보가 없으면 전체 범위에서 찾기 (안전장치)
        if (candidates.length === 0) {
            candidates = MONSTER_TEMPLATES.filter(t => !t.isBoss);
        }

        return candidates[Math.floor(Math.random() * candidates.length)];
    }

    // 현재 방 진행
    advanceRoom() {
        this.currentRoomIndex++;
        if (this.currentRoomIndex >= this.rooms.length) {
            this.state = 'clear';
            return null; // 층 클리어!
        }
        return this.rooms[this.currentRoomIndex];
    }

    // 현재 방 가져오기
    getCurrentRoom() {
        if (this.currentRoomIndex < this.rooms.length) {
            return this.rooms[this.currentRoomIndex];
        }
        return null;
    }
}
