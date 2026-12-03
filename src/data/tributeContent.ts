export interface BlossomPoem {
  id: string;
  title: string;
  lines: string[];
}

export const BLOSSOM_POEMS: BlossomPoem[] = [
  {
    id: 'poem-1',
    title: 'Bài thơ I · Trang Văn Năm Ấy',
    lines: [
      'Bốn mùa nắng ấm sân trường,',
      'Trang văn cô giảng ngát hương tình người.',
      'Từng câu chữ hóa nụ cười,',
      'Ươm mầm mơ ước rạng ngời tuổi xanh.',
    ],
  },
  {
    id: 'poem-2',
    title: 'Bài thơ II · Lời Cảm Ơn 9A2',
    lines: [
      'Bao lần bồng bột ngây thơ,',
      'Cô luôn bao dung đợi chờ đàn con.',
      'Dẫu mai năm tháng hao mòn,',
      'Ơn cô dạy dỗ vẫn còn trong tim.',
    ],
  },
  {
    id: 'poem-3',
    title: 'Bài thơ III · Kính Gửi Cô Mã Thị Quỳnh',
    lines: [
      'Hoa đào theo gió bay qua,',
      'Ngưng thành vần chữ thiết tha dâng người.',
      'Chúc cô giữ mãi nụ cười,',
      'Vững tay chèo lái muôn đời văn chương.',
    ],
  },
];

export const TRIBUTE_CARD_IMAGE = '/assets/aistudio/image_680e022f.png';
