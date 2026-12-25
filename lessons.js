// Nội dung bài học. Muốn thêm bài: chép một khối { ... } và sửa lại.
//   newKeys   phím mới của bài
//   keys      tất cả phím được dùng (phím mới + phím đã học)
//   words     từ có nghĩa, chỉ gồm các phím đã học (có thể bỏ trống)
//   wordRatio tỉ lệ từ có nghĩa so với nhóm chữ ngẫu nhiên (0 đến 1)
//   length    số ký tự mỗi lượt, khoảng 1 đến 2 phút với người mới
const LESSONS = [
  { id: 1, name: "F và J", newKeys: "fj", keys: "fj", words: [], wordRatio: 0, length: 90 },
  { id: 2, name: "D và K", newKeys: "dk", keys: "fjdk", words: [], wordRatio: 0, length: 110 },
  { id: 3, name: "S và L", newKeys: "sl", keys: "fjdksl", words: [], wordRatio: 0, length: 120 },
  {
    id: 4, name: "A và ;", newKeys: "a;", keys: "fjdksla;",
    words: ["dad", "sad", "lad", "ask", "all", "fall", "asks", "lass", "alas",
            "salad", "flask", "falls", "fads", "lads", "dads", "dad;", "all;", "ask;", "fall;", "salad;"],
    wordRatio: 0.55, length: 130
  },
  {
    id: 5, name: "G và H, ôn hàng cơ sở", newKeys: "gh", keys: "fjdksla;gh",
    words: ["has", "had", "gas", "glad", "half", "hall", "flag", "glass", "dash", "hash",
            "shall", "flash", "slash", "gash", "lash", "gala", "halls", "flags", "aha",
            "ask", "fall", "salad", "flask", "dad;", "glad;", "all;"],
    wordRatio: 0.75, length: 140
  }
];
