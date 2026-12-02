export interface LiteraryQuiz {
  prompt: string;
  sentenceBefore: string;
  sentenceAfter: string;
  options: string[];
  correctAnswer: string;
  hint: string;
}

export interface BookSpread {
  id: string;
  leftTitle: string;
  leftPageNum: string;
  leftQuote: string;
  leftBody: string;
  rightTitle: string;
  rightPageNum: string;
  quiz: LiteraryQuiz;
  isFinalBurnPage?: boolean;
}

export const BOOK_SPREADS: BookSpread[] = [
  {
    id: 'spread-1',
    leftTitle: 'Ngữ Văn 9 · Tập I',
    leftPageNum: '01',
    leftQuote: '“Văn học là nhân học.”',
    leftBody:
      'Bốn năm học dưới mái trường trung học cơ sở, mỗi tiết Ngữ văn của cô Mã Thị Quỳnh không chỉ là những trang sách mà còn là từng bài học làm người dịu dàng và sâu sắc.',
    rightTitle: 'Câu Đố Trang Văn · 01',
    rightPageNum: '02',
    quiz: {
      prompt: 'Hoàn thiện câu ca dao truyền thống về đạo nghĩa thầy trò:',
      sentenceBefore: '“Muốn sang thì bắc cầu Kiều,\nMuốn con hay chữ thì yêu lấy ',
      sentenceAfter: '.”',
      options: ['Thầy', 'Chữ', 'Sách', 'Đò'],
      correctAnswer: 'Thầy',
      hint: 'Người tận tụy dạy dỗ, truyền đạt tri thức cho học trò.',
    },
  },
  {
    id: 'spread-2',
    leftTitle: 'Ngữ Văn 9 · Tập II',
    leftPageNum: '14',
    leftQuote: '“Chữ tâm kia mới bằng ba chữ tài.”',
    leftBody:
      'Cảm ơn cô đã luôn kiên nhẫn và bao dung cho những phút bồng bột tuổi học trò của 9A2, để mỗi kỷ niệm dưới mái trường đều trở thành ký ức đẹp nhất.',
    rightTitle: 'Câu Đố Trang Văn · 02',
    rightPageNum: '15',
    quiz: {
      prompt: 'Nhắc nhớ một tác phẩm quen thuộc trong chương trình Ngữ văn 9:',
      sentenceBefore: 'Truyện ngắn “Những ngôi sao ',
      sentenceAfter: '” của nhà văn Lê Minh Khuê.',
      options: ['Xa Xôi', 'Phương Nam', 'Lấp Lánh', 'Bình Minh'],
      correctAnswer: 'Xa Xôi',
      hint: 'Tác phẩm viết về ba nữ thanh niên xung phong trên tuyến đường Trường Sơn.',
    },
  },
  {
    id: 'spread-3',
    leftTitle: 'Lời Tri Ân 9A2',
    leftPageNum: '28',
    leftQuote: '“Chở bao nhiêu đạo thuyền không khẳm.”',
    leftBody:
      'Chỉ còn vài tháng nữa thôi là khép lại hành trình lớp 9. Điều còn đọng lại mãi sau những trang văn không nằm trên giấy mực, mà ở tình cảm cô dành cho chúng em.',
    rightTitle: 'Trang Cuối · Thắp Sáng',
    rightPageNum: '29',
    quiz: {
      prompt: 'Chọn mảnh ghép cuối cùng để thắp sáng tấm thiệp gửi cô:',
      sentenceBefore: '“Chúc cô luôn mạnh khỏe, giữ mãi ',
      sentenceAfter: ' đam mê với bục giảng!”',
      options: ['Ngọn Lửa', 'Ánh Trăng', 'Cơn Gió', 'Dòng Sông'],
      correctAnswer: 'Ngọn Lửa',
      hint: 'Biểu tượng của nhiệt huyết rực cháy và tình yêu nghề giáo.',
    },
    isFinalBurnPage: true,
  },
];

export const TRIBUTE_CARD_IMAGE = '/assets/aistudio/image_680e022f.png';
