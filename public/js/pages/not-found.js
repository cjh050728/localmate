// 없는 주소로 들어왔을 때
import { emptyState } from '../ui.js';

export const title = '페이지를 찾을 수 없어요';
export const back = '#/';

export function render() {
  return emptyState({
    iconName: 'help',
    title: '없는 페이지예요',
    desc: '주소가 잘못되었을 수 있어요.',
    action: '<a class="btn btn-primary" href="#/">홈으로 가기</a>',
  });
}
