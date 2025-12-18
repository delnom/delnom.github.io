var portfolioData = {};

// JSON 데이터 로드
$j(document).ready(function() {
    // portfolios.json 파일 로드
    $j.ajax({
        url: 'data/portfolios.json',
        dataType: 'json',
        success: function(data) {
            portfolioData = data.portfolios;
            console.log('Portfolio data loaded successfully');
        },
        error: function(xhr, status, error) {
            console.error('Failed to load portfolio data:', error);
        }
    });

    // 포트폴리오 아이템 클릭 이벤트
    $j(document).on('click', '[data-portfolio]', function(e) {
        e.preventDefault();
        var portfolioId = $j(this).data('portfolio');
        openPortfolioModal(portfolioId);
    });

    // 모달 닫기 이벤트
    $j(document).on('click', '.modal_close, .modal_overlay', function(e) {
        e.preventDefault();
        closePortfolioModal();
    });

    // ESC 키로 모달 닫기
    $j(document).on('keyup', function(e) {
        if (e.keyCode === 27) {
            closePortfolioModal();
        }
    });

    // 브라우저 뒤로가기 이벤트 처리
    $j(window).on('popstate', function(e) {
        if ($j('.portfolio_modal').length > 0) {
            // 모달이 열려있으면 닫기 (skipHistory = true로 무한루프 방지)
            closePortfolioModal(true);
        }
    });
});

// 포트폴리오 모달 열기
function openPortfolioModal(portfolioId) {
    var data = portfolioData[portfolioId];

    if (!data) {
        console.error('Portfolio data not found:', portfolioId);
        return;
    }

    // History state 추가
    history.pushState({ modal: true, portfolioId: portfolioId }, '', '#' + portfolioId);

    // 모달 HTML 생성
    var modalType = data.modalType || 'normal'; // normal or full
    var modalHTML = '<div class="portfolio_modal' + (modalType === 'full' ? ' full' : '') + '">';
    modalHTML += '<div class="modal_overlay"></div>';
    modalHTML += '<div class="modal_container">';

    // 고정 헤더
    modalHTML += '<div class="modal_header">';
    modalHTML += '<h1 class="modal_title">' + data.title + '</h1>';
    modalHTML += '<button class="modal_close">&times;</button>';
    modalHTML += '</div>';

    // 스크롤 가능한 컨텐츠
    modalHTML += '<div class="modal_content">';

    // 메인 이미지
    modalHTML += '<div class="pf_main_image">';
    modalHTML += '<div class="main">';
    modalHTML += '<img src="' + data.mainImage + '" alt="' + data.title + '" />';
    modalHTML += '</div>';
    modalHTML += '</div>';

    // 타이틀과 서브타이틀
    modalHTML += '<div class="pf_header">';
    modalHTML += '<h1 class="pf_title">' + data.title + '</h1>';
    modalHTML += '<p class="pf_subtitle">' + data.subtitle + '</p>';
    modalHTML += '</div>';

    // 메타 정보
    modalHTML += '<div class="pf_meta">';
    modalHTML += '<ul class="meta_list">';
    modalHTML += '<li><span class="meta_label">Client</span><span class="meta_value">' + data.order + '</span></li>';
    modalHTML += '<li><span class="meta_label">Year</span><span class="meta_value">' + data.year + (data.month ? '.' + data.month : '') + '</span></li>';
    modalHTML += '<li><span class="meta_label">Device</span><span class="meta_value">' + data.device + '</span></li>';
    modalHTML += '</ul>';
    modalHTML += '</div>';

    // 섹션들
    if (data.sections && data.sections.length > 0) {
        data.sections.forEach(function(section) {
            modalHTML += '<div class="pf_section">';

            if (section.heading) {
                modalHTML += '<h2 class="section_heading">' + section.heading + '</h2>';
            }

            // col 값에 따라 클래스 적용 (1, 2, 3)
            var colClass = section.col ? 'col-' + section.col : 'col-1';
            modalHTML += '<div class="section_images ' + colClass + '">';

            if (section.images && section.images.length > 0) {
                section.images.forEach(function(imagePath) {
                    modalHTML += '<div class="image_item">';
                    modalHTML += '<img src="' + imagePath + '" alt="' + section.heading + '" class="lazy" />';
                    modalHTML += '</div>';
                });
            }

            modalHTML += '</div>';
            modalHTML += '</div>';
        });
    }

    modalHTML += '</div>'; // modal_content
    modalHTML += '</div>'; // modal_container
    modalHTML += '</div>'; // portfolio_modal

    // 모달을 body에 추가
    $j('body').append(modalHTML);

    // 스크롤 방지
    $j('body').addClass('modal_open');

    // 모달 표시 애니메이션
    setTimeout(function() {
        $j('.portfolio_modal').addClass('active');
    }, 10);

    // 이미지 lazy load
    $j('.portfolio_modal img.lazy').each(function() {
        var $img = $j(this);
        $img.attr('src', $img.attr('src'));
        $img.removeClass('lazy');
    });
}

// 포트폴리오 모달 닫기
function closePortfolioModal(skipHistory) {
    $j('.portfolio_modal').removeClass('active');

    setTimeout(function() {
        $j('.portfolio_modal').remove();
        $j('body').removeClass('modal_open');
    }, 300);

    // History state 제거 (뒤로가기로 닫힌 경우가 아니라면)
    if (!skipHistory && window.location.hash) {
        history.back();
    }
}
