// 导航栏滚动效果
window.addEventListener('scroll', function() {
    const header = document.querySelector('header');
    if (window.scrollY > 50) {
        header.style.padding = '10px 0';
        header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.padding = '20px 0';
        header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.05)';
    }
});

// 平滑滚动
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();

        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        const headerHeight = document.querySelector('header').offsetHeight;
        
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - headerHeight,
                behavior: 'smooth'
            });
        }
    });
});

// 表单提交
const contactForm = document.querySelector('.contact-form form');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // 获取表单数据
        const name = this.querySelector('input[type="text"]').value;
        const email = this.querySelector('input[type="email"]').value;
        const phone = this.querySelector('input[type="tel"]').value;
        const message = this.querySelector('textarea').value;
        
        // 表单验证
        if (!name || !email || !phone || !message) {
            alert('请填写所有必填字段');
            return;
        }
        
        // 模拟表单提交 - 实际项目中替换为真正的API调用
        alert('您的留言已提交，我们会尽快联系您！');
        this.reset();
    });
}

// 页面加载动画
window.addEventListener('load', function() {
    document.body.classList.add('loaded');
});

// 添加页面载入动画的样式
document.addEventListener('DOMContentLoaded', function() {
    const style = document.createElement('style');
    style.textContent = `
        body {
            opacity: 0;
            transition: opacity 0.5s;
        }
        body.loaded {
            opacity: 1;
        }
    `;
    document.head.appendChild(style);
});

// 处理模板语法
document.addEventListener('DOMContentLoaded', function() {
    // 查找包含模板语法的元素
    const footerCopyrightP = document.querySelector('.footer-copyright p:first-child');
    if (footerCopyrightP) {
        // 获取HTML内容并替换模板表达式
        let content = footerCopyrightP.innerHTML;
        // 替换 {{ new Date().getFullYear() }} 为当前年份
        content = content.replace('{{ new Date().getFullYear() }}', new Date().getFullYear());
        // 更新内容
        footerCopyrightP.innerHTML = content;
    }
}); 