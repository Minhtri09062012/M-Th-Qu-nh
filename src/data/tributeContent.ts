export interface BlossomPoem {
  id: string;
  authorCredit: string;
  lines: string[];
}

export const BLOSSOM_POEMS: BlossomPoem[] = [
  {
    id: 'ong-do',
    authorCredit: 'Ông đồ — Vũ Đình Liên',
    lines: [
      'Mỗi năm hoa đào nở,',
      'Lại thấy ông đồ già,',
      'Bày mực tàu, giấy đỏ,',
      'Bên phố đông người qua.',
    ],
  },
  {
    id: 'mua-xuan-nho-nho',
    authorCredit: 'Mùa xuân nho nhỏ — Thanh Hải',
    lines: [
      'Một mùa xuân nho nhỏ',
      'Lặng lẽ dâng cho đời',
      'Dù là tuổi hai mươi',
      'Dù là khi tóc bạc.',
    ],
  },
  {
    id: 'ca-dao-on-thay',
    authorCredit: 'Ca dao Việt Nam',
    lines: [
      'Muốn sang thì bắc cầu Kiều,',
      'Muốn con hay chữ thì yêu lấy thầy.',
      'Cơm cha, áo mẹ, chữ thầy,',
      'Nghĩ sao cho bõ những ngày ước ao.',
    ],
  },
];

export const TRIBUTE_CARD_IMAGE = '/assets/aistudio/image_680e022f.png';
export const INVITATION_CARD_IMAGE = '/assets/aistudio/image_877c65b9.png';
