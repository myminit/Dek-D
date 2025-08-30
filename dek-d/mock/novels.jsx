// dek-d/mock/novels.js
const baseNovel = {
  title: "กาลเวลาของเจ้าหญิงจอมจุ้นกับองค์ชายขี้อาย",
  author: "G.Lina",
  cover: "/images/cover.jpg",
  episodeName: "จุดเปลี่ยนความรู้สึก",
  status: "reading",
  chapter: 10,
  progress: 50,
  updatedAt: "2025-08-30T00:00:00.000Z",
};

const novels = Array.from({ length: 100 }, (_, i) => ({
  ...baseNovel,
  id: `n-${i + 1}`,
}));

export default novels;
