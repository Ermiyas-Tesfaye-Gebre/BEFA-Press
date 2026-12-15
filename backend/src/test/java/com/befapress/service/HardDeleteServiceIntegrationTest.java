package com.befapress.service;

import com.befapress.entity.*;
import com.befapress.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doNothing;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class HardDeleteServiceIntegrationTest {

    @Autowired
    private UserAdminService userAdminService;

    @Autowired
    private NewsService newsService;

    @Autowired
    private CommentService commentService;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private NewsRepository newsRepository;

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private CommentReportRepository commentReportRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private ArticleLikeRepository articleLikeRepository;

    @Autowired
    private BookmarkRepository bookmarkRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockBean
    private EmailService emailService;

    private User adminUser;
    private User targetUser;
    private Category category;

    @BeforeEach
    void setUp() {
        doNothing().when(emailService).sendAccountDeletedEmail(anyString(), anyString());

        Role adminRole = roleRepository.findByName("ROLE_SUPER_ADMIN")
                .orElseGet(() -> roleRepository.save(Role.builder().name("ROLE_SUPER_ADMIN").description("Admin").build()));
        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseGet(() -> roleRepository.save(Role.builder().name("ROLE_USER").description("User").build()));

        adminUser = userRepository.save(User.builder()
                .fullName("Test Admin")
                .email("harddelete-admin@befapress.com")
                .passwordHash(passwordEncoder.encode("Pass@123"))
                .role(adminRole)
                .status("ACTIVE")
                .isEmailVerified(true)
                .build());

        targetUser = userRepository.save(User.builder()
                .fullName("Test User")
                .email("harddelete-target@befapress.com")
                .passwordHash(passwordEncoder.encode("Pass@123"))
                .role(userRole)
                .status("ACTIVE")
                .isEmailVerified(true)
                .build());

        category = categoryRepository.findBySlug("politics")
                .orElseGet(() -> categoryRepository.save(Category.builder()
                        .name("Politics")
                        .slug("politics")
                        .status("ACTIVE")
                        .build()));
    }

    @Test
    void deleteComment_ShouldHardDeleteCommentRepliesAndReports() {
        News news = newsRepository.save(News.builder()
                .title("Test News")
                .slug("test-news-comment-hard-delete")
                .content("<p>Body</p>")
                .author(adminUser)
                .category(category)
                .status("PUBLISHED")
                .publishedAt(LocalDateTime.now())
                .build());

        Comment parent = commentRepository.save(Comment.builder()
                .news(news)
                .user(targetUser)
                .content("Parent comment")
                .status("APPROVED")
                .build());

        Comment reply = commentRepository.save(Comment.builder()
                .news(news)
                .user(adminUser)
                .parent(parent)
                .content("Child reply")
                .status("APPROVED")
                .build());

        CommentReport report = commentReportRepository.save(CommentReport.builder()
                .comment(reply)
                .reporterEmail("reporter@befapress.com")
                .reason("SPAM")
                .status("PENDING")
                .build());

        commentService.deleteComment(parent.getId());

        assertThat(commentRepository.findById(parent.getId())).isEmpty();
        assertThat(commentRepository.findById(reply.getId())).isEmpty();
        assertThat(commentReportRepository.findById(report.getId())).isEmpty();
    }

    @Test
    void deleteNews_ShouldHardDeleteNewsAndAllDependentRecords() {
        News news = newsRepository.save(News.builder()
                .title("Test News Hard Delete")
                .slug("test-news-hard-delete")
                .content("<p>Body</p>")
                .author(adminUser)
                .category(category)
                .status("PUBLISHED")
                .publishedAt(LocalDateTime.now())
                .build());

        Comment comment = commentRepository.save(Comment.builder()
                .news(news)
                .user(targetUser)
                .content("Comment on news")
                .status("APPROVED")
                .build());

        articleLikeRepository.save(ArticleLike.builder().user(targetUser).news(news).build());
        bookmarkRepository.save(Bookmark.builder().user(targetUser).news(news).build());

        newsService.deleteNews(news.getId());

        assertThat(newsRepository.findById(news.getId())).isEmpty();
        assertThat(commentRepository.findById(comment.getId())).isEmpty();
        assertThat(articleLikeRepository.countByNewsId(news.getId())).isZero();
    }

    @Test
    void deleteUser_ShouldHardDeleteUserAndCleanDependencies() {
        News news = newsRepository.save(News.builder()
                .title("Authored News Reassignment")
                .slug("authored-news-reassignment")
                .content("<p>Body</p>")
                .author(targetUser)
                .category(category)
                .status("PUBLISHED")
                .publishedAt(LocalDateTime.now())
                .build());

        Comment comment = commentRepository.save(Comment.builder()
                .news(news)
                .user(targetUser)
                .content("User comment")
                .status("APPROVED")
                .build());

        articleLikeRepository.save(ArticleLike.builder().user(targetUser).news(news).build());
        bookmarkRepository.save(Bookmark.builder().user(targetUser).news(news).build());

        userAdminService.deleteUser(targetUser.getId(), adminUser.getId(), adminUser.getEmail());

        assertThat(userRepository.findById(targetUser.getId())).isEmpty();
        assertThat(commentRepository.findById(comment.getId())).isEmpty();
        News reassigned = newsRepository.findById(news.getId()).orElseThrow();
        assertThat(reassigned.getAuthor().getId()).isEqualTo(adminUser.getId());
    }

    @Test
    void deleteNotificationAndClearAll_ShouldHardDeleteRows() {
        Notification n1 = notificationRepository.save(Notification.builder()
                .message("Alert 1")
                .type(Notification.NotificationType.SYSTEM)
                .isRead(false)
                .build());
        Notification n2 = notificationRepository.save(Notification.builder()
                .message("Alert 2")
                .type(Notification.NotificationType.NEWS)
                .isRead(true)
                .build());

        notificationService.deleteNotification(n1.getId());
        assertThat(notificationRepository.findById(n1.getId())).isEmpty();
        assertThat(notificationRepository.findById(n2.getId())).isPresent();

        notificationService.deleteAllNotifications();
        assertThat(notificationRepository.count()).isZero();
    }
}
