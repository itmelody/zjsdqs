<template>
  <div v-if="!isPreviewPage" class="page-comment-layer">
    <!-- 页面锚点：备忘录图标（文档坐标；弹窗打开时隐藏） -->
    <div
      v-show="!modalOpen"
      v-for="mark in pageMarks"
      :key="mark.id"
      class="pc-mark"
      :style="{ left: mark.x + 'px', top: mark.y + 'px' }"
      :title="mark.resolved ? '文本说明（已解决，可拖动）' : '文本说明（未解决，可拖动）'"
      :class="{ resolved: mark.resolved, dragging: markDrag.active && markDrag.id === mark.id }"
      @mousedown.stop="onMarkMouseDown($event, mark)"
      @click.stop="onMarkClick(mark)"
    >
      <svg viewBox="0 0 40 28" fill="none">
        <path d="M34 3 H6 C4.3 3 3 4.3 3 6 V19 C3 20.7 4.3 22 6 22 H16 V26.5 L21 22 H34 C35.7 22 37 20.7 37 19 V6 C37 4.3 35.7 3 34 3 Z" :fill="mark.resolved ? '#52c41a' : '#ff4d4f'" stroke="#ffffff" stroke-width="1.6" />
        <text x="20" y="13.5" text-anchor="middle" dominant-baseline="middle" font-size="8" font-weight="700" fill="#ffffff">说明#{{ markNo(mark) }}</text>
      </svg>
    </div>

    <!-- 新建评论气泡（可拖动） -->
    <div
      v-if="composer.show && !modalOpen"
      ref="composerRef"
      class="pc-bubble pc-create"
      :class="{ dragging: drag.active && drag.target === 'create' }"
      :style="composerStyle"
      @mousedown="startDrag($event, 'create')"
      @click.stop
      @contextmenu.stop.prevent
    >
      <div class="pc-create-input">
        <textarea
          ref="createInputRef"
          v-model="composer.text"
          placeholder="添加文本说明…"
          rows="3"
          @keydown.esc.stop.prevent="closeComposer"
        ></textarea>
        <div v-if="composer.images.length || composer.files.length" class="pc-attach-preview">
          <div v-for="(img, i) in composer.images" :key="'i' + i" class="pc-attach-item">
            <img :src="img" />
            <span class="pc-attach-del" @click="composer.images.splice(i, 1)">×</span>
          </div>
          <div v-for="(f, i) in composer.files" :key="'f' + i" class="pc-attach-item file">
            <span class="pc-file-chip">📄 {{ f.name }}</span>
            <span class="pc-attach-del" @click="composer.files.splice(i, 1)">×</span>
          </div>
        </div>
      </div>
      <div class="pc-divider"></div>
      <div class="pc-create-bar">
        <div class="pc-create-tools">
          <span class="pc-tool" title="表情" @click="emojiOpen = !emojiOpen">😊</span>
          <span class="pc-tool" title="图片" @click="pickImage">🖼️</span>
          <span class="pc-tool" title="文件" @click="pickFile">📎</span>
          <span class="pc-tool drag-hint" title="按住此栏可拖动">✥</span>
          <div v-if="emojiOpen" class="pc-emoji-panel">
            <span v-for="e in emojiList" :key="e" @click="composer.text += e; emojiOpen = false">{{ e }}</span>
          </div>
        </div>
        <button
          class="pc-send"
          :disabled="!canSend"
          :title="canSend ? '发送' : '请输入内容或添加附件'"
          @click="submitCreate"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 19 V5" />
            <path d="M5 12 L12 5 L19 12" />
          </svg>
        </button>
      </div>
    </div>

    <!-- 评论详情气泡（可拖动） -->
    <div
      v-if="detail.mark && !detail.mark.belongModal && !modalOpen"
      ref="detailRef"
      class="pc-bubble pc-detail"
      :class="{ dragging: drag.active && drag.target === 'detail' }"
      :style="detailStyle"
      @mousedown="startDrag($event, 'detail')"
      @click.stop
      @contextmenu.stop.prevent
    >
      <div class="pc-detail-head">
        <span class="pc-detail-title">说明#{{ markNo(detail.mark) }}</span>
        <a-select
          class="pc-req-select"
          size="small"
          :value="detail.mark.reqCode || undefined"
          :options="markReqOptions"
          placeholder="关联需求"
          allow-clear
          :dropdown-match-select-width="false"
          :get-popup-container="(trig: HTMLElement) => trig.closest('.pc-bubble') || trig.parentElement"
          @change="setMarkReqCode"
        />
        <div class="pc-detail-actions">
          <button
            class="pc-head-btn"
            :title="detail.mark.resolved ? '标记为未解决' : '标记为已解决'"
            :class="{ active: detail.mark.resolved }"
            @click="toggleResolved"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M8 12 L11 15 L16.5 9.5" />
            </svg>
          </button>
          <button class="pc-head-btn danger" title="删除该说明" @click="confirmRemoveMark">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 7 H20" /><path d="M9 7 V4.5 H15 V7" /><path d="M6.5 7 L7.5 20 H16.5 L17.5 7" />
            </svg>
          </button>
          <button class="pc-head-btn" title="关闭" @click="detail.mark = null">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <path d="M6 6 L18 18" /><path d="M18 6 L6 18" />
            </svg>
          </button>
        </div>
      </div>
      <div class="pc-divider"></div>
      <div class="pc-comments">
        <div v-if="!detail.mark.comments.length" class="pc-empty">暂无内容</div>
          <div v-for="c in detail.mark.comments" :key="c.id" class="pc-comment">
          <div class="pc-avatar">Y</div>
          <div class="pc-comment-main">
            <div class="pc-comment-meta">
              <span class="pc-comment-author">{{ c.author }}</span>
              <span class="pc-comment-time">{{ formatTime(c.time) }}</span>
              <span v-if="editing.id === c.id" class="pc-comment-edited">编辑中</span>
              <span v-else-if="c.edited" class="pc-comment-edited">已编辑</span>
              <button v-if="editing.id !== c.id" class="pc-edit-btn" title="编辑这条评论" @click="startEdit(c)">✎</button>
              <button v-if="editing.id !== c.id" class="pc-edit-btn del" :class="{ confirming: removeCommentConfirmId === c.id }" :title="removeCommentConfirmId === c.id ? '再次点击确认删除' : '删除这条评论'" @click="onRemoveCommentBtn(c)">{{ removeCommentConfirmId === c.id ? '确认删除' : '🗑' }}</button>
            </div>
            <!-- 编辑态 -->
            <div v-if="editing.id === c.id" class="pc-edit-box">
              <textarea v-model="editing.text" rows="3" placeholder="修改评论内容…" @keydown.esc.stop.prevent="cancelEdit" @keydown.enter.exact.prevent="saveEdit(c)"></textarea>
              <div v-if="editing.images.length || editing.files.length" class="pc-attach-preview">
                <div v-for="(img, i) in editing.images" :key="'i' + i" class="pc-attach-item">
                  <img :src="img" />
                  <span class="pc-attach-del" @click="editing.images.splice(i, 1)">×</span>
                </div>
                <div v-for="(f, i) in editing.files" :key="'f' + i" class="pc-attach-item file">
                  <span class="pc-file-chip">📄 {{ f.name }}</span>
                  <span class="pc-attach-del" @click="editing.files.splice(i, 1)">×</span>
                </div>
              </div>
              <div class="pc-edit-bar">
                <div class="pc-create-tools small">
                  <span class="pc-tool" title="添加图片" @click="pickAttachment('edit', 'image')">🖼️</span>
                  <span class="pc-tool" title="添加文件" @click="pickAttachment('edit', 'file')">📎</span>
                </div>
                <div class="pc-edit-actions">
                  <button class="pc-edit-cancel" @click="cancelEdit">取消</button>
                  <button class="pc-edit-save" :disabled="!canSaveEdit" @click="saveEdit(c)">保存</button>
                </div>
              </div>
            </div>
            <div v-else class="pc-comment-text">{{ c.text }}</div>
              <div v-if="editing.id !== c.id && c.images?.length" class="pc-comment-imgs">
              <img v-for="(img, i) in c.images" :key="i" :src="img" @click="previewImages(c.images, i)" />
            </div>
            <div v-if="editing.id !== c.id && c.files?.length" class="pc-comment-files">
              <span v-for="(f, fi) in c.files" :key="f.name + fi" class="pc-file-link" title="点击预览" @click="previewFile(f, detail.mark!, c, fi)">📄 {{ f.name }}（{{ Math.max(1, Math.round(f.size / 1024)) }}KB）</span>
            </div>
          </div>
        </div>
      </div>
      <div class="pc-reply">
        <div class="pc-avatar">Y</div>
        <div class="pc-reply-box" :class="{ focused: replyFocused }">
          <textarea
            v-model="detail.reply"
            placeholder="回复…"
            rows="1"
            @focus="replyFocused = true"
            @blur="replyFocused = false"
            @keydown.esc.stop.prevent="detail.mark = null"
          ></textarea>
          <div v-if="detail.replyImages.length || detail.replyFiles.length" class="pc-attach-preview">
            <div v-for="(img, i) in detail.replyImages" :key="'ri' + i" class="pc-attach-item">
              <img :src="img" />
              <span class="pc-attach-del" @click="detail.replyImages.splice(i, 1)">×</span>
            </div>
            <div v-for="(f, i) in detail.replyFiles" :key="'rf' + i" class="pc-attach-item file">
              <span class="pc-file-chip">📄 {{ f.name }}</span>
              <span class="pc-attach-del" @click="detail.replyFiles.splice(i, 1)">×</span>
            </div>
          </div>
          <div class="pc-reply-bar">
            <div class="pc-create-tools small">
              <span class="pc-tool" title="添加图片" @click="pickAttachment('reply', 'image')">🖼️</span>
              <span class="pc-tool" title="添加文件" @click="pickAttachment('reply', 'file')">📎</span>
            </div>
            <button class="pc-send small" :disabled="!canReply" @click="submitReply">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 19 V5" /><path d="M5 12 L12 5 L19 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div v-if="detail.mark.resolved" class="pc-resolved-bar">✓ 已解决</div>
    </div>

    <!-- 删除二次确认 -->
    <div v-if="removeConfirm.show" class="pc-confirm" :style="{ left: removeConfirm.x + 'px', top: removeConfirm.y + 'px' }" @click.stop>
      <div class="pc-confirm-text">确定删除该说明吗？删除后不可恢复。</div>
      <div class="pc-confirm-actions">
        <button class="pc-confirm-cancel" @click="removeConfirm.show = false">取消</button>
        <button class="pc-confirm-ok" @click="doRemoveMark">删除</button>
      </div>
    </div>

    <!-- 弹窗锚点（滚动内容区）：Teleport 到弹窗滚动内容容器（跟随内容滚动，如普查表内字段） -->
    <teleport v-if="modalOpen && modalScrollHost" :to="modalScrollHost">
      <div
        v-for="mark in modalMarksInHost"
        :key="mark.id"
        class="pc-mark pc-mark-modal"
        :class="{ resolved: mark.resolved, dragging: markDrag.active && markDrag.id === mark.id }"
        :style="markHostStyle(mark)"
        :title="mark.resolved ? '文本说明（已解决，可拖动）' : '文本说明（未解决，可拖动）'"
        @mousedown.stop="onMarkMouseDown($event, mark)"
        @click.stop="onMarkClick(mark)"
      >
        <svg viewBox="0 0 40 28" fill="none">
          <path d="M34 3 H6 C4.3 3 3 4.3 3 6 V19 C3 20.7 4.3 22 6 22 H16 V26.5 L21 22 H34 C35.7 22 37 20.7 37 19 V6 C37 4.3 35.7 3 34 3 Z" :fill="mark.resolved ? '#52c41a' : '#ff4d4f'" stroke="#ffffff" stroke-width="1.6" />
          <text x="20" y="13.5" text-anchor="middle" dominant-baseline="middle" font-size="8" font-weight="700" fill="#ffffff">说明#{{ markNo(mark) }}</text>
        </svg>
      </div>
    </teleport>
    <!-- 弹窗锚点（固定区：页签栏/标题等滚动容器上方区域，或无滚动容器的弹窗）：贴弹窗本体渲染，不随内容滚动 -->
    <teleport v-if="modalOpen && visibleModalEl && modalMarksOnModal.length" :to="visibleModalEl">
      <div
        v-for="mark in modalMarksOnModal"
        :key="mark.id"
        class="pc-mark pc-mark-modal"
        :class="{ resolved: mark.resolved, dragging: markDrag.active && markDrag.id === mark.id }"
        :style="{ left: mark.x + 'px', top: mark.y + 'px' }"
        :title="mark.resolved ? '文本说明（已解决，可拖动）' : '文本说明（未解决，可拖动）'"
        @mousedown.stop="onMarkMouseDown($event, mark)"
        @click.stop="onMarkClick(mark)"
      >
        <svg viewBox="0 0 40 28" fill="none">
          <path d="M34 3 H6 C4.3 3 3 4.3 3 6 V19 C3 20.7 4.3 22 6 22 H16 V26.5 L21 22 H34 C35.7 22 37 20.7 37 19 V6 C37 4.3 35.7 3 34 3 Z" :fill="mark.resolved ? '#52c41a' : '#ff4d4f'" stroke="#ffffff" stroke-width="1.6" />
          <text x="20" y="13.5" text-anchor="middle" dominant-baseline="middle" font-size="8" font-weight="700" fill="#ffffff">说明#{{ markNo(mark) }}</text>
        </svg>
      </div>
    </teleport>

    <!-- 弹窗内新建/详情气泡：fixed 视口坐标，留在评论层内（层级高于弹窗，且不被说明列表遮挡） -->
      <div v-if="composer.show && modalOpen" ref="composerRef" class="pc-bubble pc-create pc-in-modal" :class="{ dragging: drag.active && drag.target === 'create' }" :style="composerStyle" @mousedown="startDrag($event, 'create')" @click.stop @contextmenu.stop.prevent>
        <div class="pc-create-input">
          <textarea ref="createInputRef" v-model="composer.text" placeholder="添加文本说明…" rows="3" @keydown.esc.stop.prevent="closeComposer"></textarea>
          <div v-if="composer.images.length || composer.files.length" class="pc-attach-preview">
            <div v-for="(img, i) in composer.images" :key="'i' + i" class="pc-attach-item">
              <img :src="img" />
              <span class="pc-attach-del" @click="composer.images.splice(i, 1)">×</span>
            </div>
            <div v-for="(f, i) in composer.files" :key="'f' + i" class="pc-attach-item file">
              <span class="pc-file-chip">📄 {{ f.name }}</span>
              <span class="pc-attach-del" @click="composer.files.splice(i, 1)">×</span>
            </div>
          </div>
        </div>
        <div class="pc-divider"></div>
        <div class="pc-create-bar">
          <div class="pc-create-tools">
            <span class="pc-tool" title="表情" @click="emojiOpen = !emojiOpen">😊</span>
            <span class="pc-tool" title="图片" @click="pickImage">🖼️</span>
            <span class="pc-tool" title="文件" @click="pickFile">📎</span>
            <div v-if="emojiOpen" class="pc-emoji-panel">
              <span v-for="e in emojiList" :key="e" @click="composer.text += e; emojiOpen = false">{{ e }}</span>
            </div>
          </div>
          <button class="pc-send" :disabled="!canSend" @click="submitCreate">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19 V5" /><path d="M5 12 L12 5 L19 12" /></svg>
          </button>
        </div>
      </div>
      <div v-if="modalOpen && modalMarks.length && detail.mark && detail.mark.belongModal" ref="detailRef" class="pc-bubble pc-detail pc-in-modal" :class="{ dragging: drag.active && drag.target === 'detail' }" :style="modalDetailStyle" @mousedown="startDrag($event, 'detail')" @click.stop @contextmenu.stop.prevent>
        <!-- 详情头部 + 列表 + 回复（与页面版一致，嵌入弹窗） -->
        <div class="pc-detail-head">
          <span class="pc-detail-title">说明#{{ markNo(detail.mark) }}</span>
          <a-select
              class="pc-req-select"
              size="small"
              :value="detail.mark.reqCode || undefined"
              :options="markReqOptions"
              placeholder="关联需求"
              allow-clear
              :dropdown-match-select-width="false"
              :get-popup-container="(trig: HTMLElement) => trig.closest('.pc-bubble') || trig.parentElement"
              @change="setMarkReqCode"
            />
          <div class="pc-detail-actions">
            <button class="pc-head-btn" :class="{ active: detail.mark.resolved }" @click="toggleResolved">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M8 12 L11 15 L16.5 9.5" /></svg>
            </button>
            <button class="pc-head-btn danger" @click="confirmRemoveMark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7 H20" /><path d="M9 7 V4.5 H15 V7" /><path d="M6.5 7 L7.5 20 H16.5 L17.5 7" /></svg>
            </button>
            <button class="pc-head-btn" @click="detail.mark = null">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6 L18 18" /><path d="M18 6 L6 18" /></svg>
            </button>
          </div>
        </div>
        <div class="pc-divider"></div>
        <div class="pc-comments">
          <div v-if="!detail.mark.comments.length" class="pc-empty">暂无内容</div>
          <div v-for="c in detail.mark.comments" :key="c.id" class="pc-comment">
            <div class="pc-avatar">Y</div>
            <div class="pc-comment-main">
              <div class="pc-comment-meta">
                <span class="pc-comment-author">{{ c.author }}</span>
                <span class="pc-comment-time">{{ formatTime(c.time) }}</span>
                <span v-if="editing.id === c.id" class="pc-comment-edited">编辑中</span>
                <span v-else-if="c.edited" class="pc-comment-edited">已编辑</span>
                <button v-if="editing.id !== c.id" class="pc-edit-btn" title="编辑这条评论" @click="startEdit(c)">✎</button>
              <button v-if="editing.id !== c.id" class="pc-edit-btn del" :class="{ confirming: removeCommentConfirmId === c.id }" :title="removeCommentConfirmId === c.id ? '再次点击确认删除' : '删除这条评论'" @click="onRemoveCommentBtn(c)">{{ removeCommentConfirmId === c.id ? '确认删除' : '🗑' }}</button>
              </div>
              <!-- 编辑态 -->
              <div v-if="editing.id === c.id" class="pc-edit-box">
                <textarea v-model="editing.text" rows="3" placeholder="修改评论内容…" @keydown.esc.stop.prevent="cancelEdit" @keydown.enter.exact.prevent="saveEdit(c)"></textarea>
                <div v-if="editing.images.length || editing.files.length" class="pc-attach-preview">
                  <div v-for="(img, i) in editing.images" :key="'i' + i" class="pc-attach-item">
                    <img :src="img" />
                    <span class="pc-attach-del" @click="editing.images.splice(i, 1)">×</span>
                  </div>
                  <div v-for="(f, i) in editing.files" :key="'f' + i" class="pc-attach-item file">
                    <span class="pc-file-chip">📄 {{ f.name }}</span>
                    <span class="pc-attach-del" @click="editing.files.splice(i, 1)">×</span>
                  </div>
                </div>
                <div class="pc-edit-bar">
                  <div class="pc-create-tools small">
                    <span class="pc-tool" title="添加图片" @click="pickAttachment('edit', 'image')">🖼️</span>
                    <span class="pc-tool" title="添加文件" @click="pickAttachment('edit', 'file')">📎</span>
                  </div>
                  <div class="pc-edit-actions">
                    <button class="pc-edit-cancel" @click="cancelEdit">取消</button>
                    <button class="pc-edit-save" :disabled="!canSaveEdit" @click="saveEdit(c)">保存</button>
                  </div>
                </div>
              </div>
              <div v-else class="pc-comment-text">{{ c.text }}</div>
                <div v-if="editing.id !== c.id && c.images?.length" class="pc-comment-imgs">
                  <img v-for="(img, i) in c.images" :key="i" :src="img" @click="previewImages(c.images, i)" />
                </div>
              <div v-if="editing.id !== c.id && c.files?.length" class="pc-comment-files">
                <span v-for="(f, fi) in c.files" :key="f.name + fi" class="pc-file-link" title="点击预览" @click="previewFile(f, detail.mark!, c, fi)">📄 {{ f.name }}（{{ Math.max(1, Math.round(f.size / 1024)) }}KB）</span>
              </div>
            </div>
          </div>
        </div>
        <div class="pc-reply">
          <div class="pc-avatar">Y</div>
          <div class="pc-reply-box" :class="{ focused: replyFocused }">
            <textarea v-model="detail.reply" placeholder="回复…" rows="1" @focus="replyFocused = true" @blur="replyFocused = false" @keydown.esc.stop.prevent="detail.mark = null"></textarea>
            <div v-if="detail.replyImages.length || detail.replyFiles.length" class="pc-attach-preview">
              <div v-for="(img, i) in detail.replyImages" :key="'ri' + i" class="pc-attach-item">
                <img :src="img" />
                <span class="pc-attach-del" @click="detail.replyImages.splice(i, 1)">×</span>
              </div>
              <div v-for="(f, i) in detail.replyFiles" :key="'rf' + i" class="pc-attach-item file">
                <span class="pc-file-chip">📄 {{ f.name }}</span>
                <span class="pc-attach-del" @click="detail.replyFiles.splice(i, 1)">×</span>
              </div>
            </div>
            <div class="pc-reply-bar">
              <div class="pc-create-tools small">
                <span class="pc-tool" title="添加图片" @click="pickAttachment('reply', 'image')">🖼️</span>
                <span class="pc-tool" title="添加文件" @click="pickAttachment('reply', 'file')">📎</span>
              </div>
              <button class="pc-send small" :disabled="!canReply" @click="submitReply">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19 V5" /><path d="M5 12 L12 5 L19 12" /></svg>
              </button>
            </div>
          </div>
        </div>
        <div v-if="detail.mark.resolved" class="pc-resolved-bar">✓ 已解决</div>
      </div>

    <!-- 说明列表：列表始终在圆形按钮左侧，整块可随按钮拖动 -->
    <div
      class="pc-side"
      :class="{ collapsed: sideCollapsed }"
      :style="sidePositionStyle"
    >
      <div v-if="!sideCollapsed" class="pc-side-body">
        <div class="pc-side-head">
          <span class="pc-side-title">说明列表</span>
          <button class="pc-icon-btn pc-settings-trigger" :class="{ on: settingsOpen }" title="设置" @click.stop="toggleSettings">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
            </svg>
          </button>
          <button class="pc-filter-trigger" :class="{ on: listFilter !== 'all' }" @click.stop="filterMenuOpen = !filterMenuOpen">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 5 H21 L14.5 12.5 V19 L9.5 21 V12.5 Z" />
            </svg>
            <span>{{ filterLabel }}</span>
            <svg class="caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 9 L12 15 L18 9" />
            </svg>
          </button>
          <div v-if="filterMenuOpen" class="pc-filter-menu" @click.stop>
            <button v-for="opt in filterOptions" :key="opt.value" class="pc-filter-opt" :class="{ on: listFilter === opt.value }" @click="applyFilter(opt.value)">
              <span class="pc-filter-check">{{ listFilter === opt.value ? '✓' : '' }}</span>
              <span>{{ opt.label }}</span>
              <span v-if="opt.count != null" class="pc-filter-count">{{ opt.count }}</span>
            </button>
            <div class="pc-filter-divider"></div>
            <button class="pc-filter-opt" :class="{ on: onlyCurrentPage }" @click="onlyCurrentPage = !onlyCurrentPage">
              <span class="pc-filter-check">{{ onlyCurrentPage ? '✓' : '' }}</span>
              <span>仅显示当前页面</span>
              <span class="pc-filter-count">{{ currentPageCount }}</span>
            </button>
          </div>
          <!-- 设置面板：从说明列表头部弹出，无遮罩（Esc/✕/点外部关闭），白底卡片风格 -->
          <div v-if="settingsOpen" class="pc-settings" @click.stop>
            <div class="pc-settings-head">
              <span class="pc-settings-title">设置</span>
              <button class="pc-settings-close" title="关闭" @click="settingsOpen = false">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M6 6 L18 18 M18 6 L6 18" />
                </svg>
              </button>
            </div>
            <div class="pc-settings-sec">
              <div class="pc-settings-sec-head">
                <span class="pc-settings-sec-title">需求编码录入</span>
                <span class="pc-settings-sec-meta">已录入 {{ linkedCount }}/{{ reqPanel.list.length }}</span>
              </div>
              <div class="pc-settings-sec-desc">来源：项目管理系统·需求管理页（非草稿需求），点击条目录入 / 取消，全员共享</div>
              <div v-if="reqPanel.loading" class="pc-settings-loading">正在获取需求列表…</div>
              <div v-else-if="reqPanel.error" class="pc-settings-error">
                <span>{{ reqPanel.error }}</span>
                <button @click="loadRequirementOptions">重试</button>
              </div>
              <div v-else class="pc-req-list">
                <div v-if="!reqPanel.list.length" class="pc-req-empty">需求管理页暂无非草稿需求</div>
                <button
                  v-for="r in reqPanel.list"
                  :key="r.id"
                  class="pc-req-item"
                  :class="{ on: reqCodes.includes(r.code) }"
                  :title="r.title"
                  @click="toggleReqCode(r.code)"
                >
                  <span class="pc-req-code">{{ r.code }}</span>
                  <span class="pc-req-name">{{ r.title || '（未命名需求）' }}</span>
                  <span class="pc-req-mark">{{ reqCodes.includes(r.code) ? '✓' : '+' }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        <!-- 需求编码筛选：按说明关联的 REQ-XXXX 过滤列表（选项来自设置页已录入编码） -->
        <div class="pc-req-filter-row">
          <span class="pc-req-filter-label">需求</span>
          <a-select
            v-model:value="reqFilter"
            size="small"
            :options="listReqFilterOptions"
            placeholder="全部需求"
            allow-clear
            :dropdown-match-select-width="false"
            class="pc-req-filter-select"
            :get-popup-container="(trig: HTMLElement) => trig.closest('.pc-side-body') || trig.parentElement"
            @mousedown.stop
          />
        </div>
        <div class="pc-side-list">
          <div v-if="!filteredMarks.length" class="pc-side-empty">{{ listFilter === 'none' ? '已隐藏全部说明（切回“显示全部”可恢复）' : reqFilter ? '没有关联 ' + reqFilter + ' 的说明' : '暂无说明' }}</div>
          <div
            v-for="m in pagedMarks"
            :key="m.id"
            class="pc-side-item"
            :class="{ resolved: m.resolved, active: detail.mark?.id === m.id }"
            @click="jumpToMark(m)"
          >
            <div class="pc-avatar small">Y</div>
            <div class="pc-side-item-main">
              <div class="pc-side-item-meta">
                <span class="pc-side-item-anchor">说明#{{ markNo(m) }} · {{ m.pageTitle }}{{ m.belongModal ? '-' + m.belongModal : '' }}{{ m.belongTab ? '-' + m.belongTab : '' }}</span>
                <span v-if="m.reqCode" class="pc-side-item-req" :title="'关联需求：' + reqTip(m.reqCode)">{{ m.reqCode }}</span>
                <span v-if="m.resolved" class="pc-side-item-check" title="已解决">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 L10 17.5 L19 7" /></svg>
                </span>
                <span v-else class="pc-side-item-dot" title="未解决"></span>
              </div>
              <div class="pc-side-item-author">{{ lastComment(m).author }} · {{ formatTime(lastComment(m).time) }}</div>
              <div class="pc-side-item-text">{{ previewOf(m) }}</div>
            </div>
          </div>
        </div>
        <!-- 底部翻页：恒显（少于10条也显示，面板高度恒定为10条满页高度不随条数跳变）；antd 紧凑分页，左侧“共 N 条” -->
        <div class="pc-side-foot">
          <a-pagination
            v-model:current="sidePage"
            :total="filteredMarks.length"
            :page-size="SIDE_PAGE_SIZE"
            size="small"
            :show-size-changer="false"
            :show-quick-jumper="false"
            :show-total="(t: number) => `共 ${t} 条`"
          />
        </div>
      </div>
      <button
        class="pc-side-toggle"
        :class="{ grabbing: sideDrag.active }"
        :title="sideCollapsed ? '展开说明列表' : '收起说明列表（可按住此按钮拖动）'"
        @mousedown.stop="onSideToggleDown"
        @click.stop="onSideToggleClick"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 11.5 a8.5 8.5 0 0 1 -8.5 8.5 c-1.6 0 -3.1 -0.4 -4.4 -1.2 L3 20 l1.2 -5.1 A8.5 8.5 0 1 1 21 11.5 Z" />
          <path d="M8.5 10.5 h7" /><path d="M8.5 13.5 h4.5" />
        </svg>
        <span v-if="sideCollapsed && unresolvedCount" class="pc-side-badge">{{ unresolvedCount }}</span>
      </button>
    </div>

    <!-- 图片预览：灯箱（滚轮/按钮缩放、拖拽平移、适应窗口/原始大小切换、下载原图，点遮罩或 Esc 关闭） -->
    <div
      v-if="previewSrc"
      class="pc-preview"
      @click.self="closePreview"
      @wheel.prevent="onPreviewWheel"
      @mousemove="onPreviewDragMove"
      @mouseup="onPreviewDragEnd"
      @mouseleave="onPreviewDragEnd"
    >
      <img
        :src="previewSrc"
        :style="{ transform: `translate(${pv.x}px, ${pv.y}px) scale(${pv.k})` }"
        :class="{ grabbing: pv.dragging }"
        title="滚轮缩放 · 拖动平移 · 双击看原图"
        @load="onPreviewImgLoad"
        @dblclick.stop="togglePreviewActual"
        @mousedown="onPreviewDragStart"
        @dragstart.prevent
      />
      <!-- 多图切换：左右箭头（循环）+ 计数 -->
      <button v-if="previewList.length > 1" class="pc-pv-nav prev" title="上一张（←）" @click.stop="switchPreview(-1)">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5 L8 12 L15 19" /></svg>
      </button>
      <button v-if="previewList.length > 1" class="pc-pv-nav next" title="下一张（→）" @click.stop="switchPreview(1)">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5 L16 12 L9 19" /></svg>
      </button>
      <div class="pc-pv-toolbar" @click.stop @mousedown.stop>
        <span v-if="previewList.length > 1" class="pc-pv-count">{{ previewIdx + 1 }} / {{ previewList.length }}</span>
        <button class="pc-pv-btn" title="缩小" @click="zoomPreviewBy(1 / 1.25)">−</button>
        <span class="pc-pv-scale" title="当前显示比例（点击回到适应窗口）" @click="fitPreview">{{ previewScaleText }}</span>
        <button class="pc-pv-btn" title="放大" @click="zoomPreviewBy(1.25)">＋</button>
        <span class="pc-pv-sep"></span>
        <button class="pc-pv-btn" :class="{ on: previewIsFit }" title="适应窗口大小" @click="fitPreview">适应</button>
        <button class="pc-pv-btn" :class="{ on: previewIsActual }" title="按图片原始像素大小显示" @click="togglePreviewActual">1 : 1</button>
        <span class="pc-pv-sep"></span>
        <button class="pc-pv-btn dl" title="下载原图到本地" @click="downloadPreview">下载</button>
        <button class="pc-pv-btn" title="关闭（Esc）" @click="closePreview">✕</button>
      </div>
    </div>

    <!-- 文件预览：PDF 浏览器原生 / Word·Excel 在线预览 + 下载兼底 -->
    <div v-if="filePreview.show" class="pc-preview pc-file-preview" @click.self="closeFilePreview">
      <div class="pc-file-box">
        <div class="pc-file-head">
          <span class="pc-file-name" :title="filePreview.name">📄 {{ filePreview.name }}</span>
          <div class="pc-file-acts">
            <a class="pc-file-act" :href="filePreview.url" :download="filePreview.name" target="_blank" rel="noopener">下载</a>
            <button class="pc-file-act close" title="关闭" @click="closeFilePreview">✕</button>
          </div>
        </div>
        <div class="pc-file-body">
          <iframe v-if="filePreview.src" :src="filePreview.src" frameborder="0" allowfullscreen></iframe>
          <div v-else-if="filePreview.mode === 'docx'" class="pc-docx-body">
            <div v-show="filePreview.docxState === 'ready'" ref="docxHostRef" class="pc-docx-host"></div>
            <div v-if="filePreview.docxState !== 'ready'" class="pc-file-tip">{{ filePreview.docxState === 'loading' ? '文档加载中…' : '文档预览失败，请点击右上角下载后查看' }}</div>
          </div>
          <div v-else class="pc-file-tip">该格式暂不支持内嵌预览，请点击右上角下载后查看</div>
        </div>
        <div v-if="filePreview.mode === 'office'" class="pc-file-foot">在线预览由 Microsoft Office 提供；若无法加载（内网/离线），请下载后打开</div>
      </div>
    </div>

    <!-- 点击空白关闭临时浮层（新建框/删除确认）；详情气泡不参与：点外部不关闭说明（仅 ✕/Esc 关），
         页面态打开详情时无遮罩、页面可正常交互（与弹窗态一致）。弹窗态不显示遮罩：弹窗自身有遮罩 -->
    <div v-if="!modalOpen && (composer.show || removeConfirm.show) && !drag.active" class="pc-mask" @click="closeTransient"></div>

    <input ref="imageInputRef" type="file" accept="image/*" multiple hidden @change="onImagePicked" />
    <input ref="fileInputRef" type="file" multiple hidden @change="onFilePicked" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch, nextTick, h } from 'vue'
import { useRoute } from 'vue-router'
import router from '@/router'
import { Modal, message } from 'ant-design-vue'
import { renderAsync } from 'docx-preview'

interface PcFile { name: string; size: number; type: string; blob?: string; rev?: number } // rev：版本指纹（上传时间戳）——附件删除重传后 URL 随 rev 变化，击穿浏览器旧缓存
interface PcComment {
  id: string
  author: string
  time: number
  text: string
  images: string[]
  files: PcFile[]
  edited?: boolean // 编辑过
}
interface PcComment {
  id: string
  author: string
  time: number
  text: string
  images: string[]
  files: PcFile[]
}
interface PcMark {
  id: string
  x: number
  y: number
  resolved: boolean
  createdAt: number
  comments: PcComment[]
  // 所属页面（跨页聚合用）
  pagePath: string
  pageTitle: string
  // 弹窗归属（有值 = 跟随弹窗显示；弹窗标题文本）
  belongModal?: string
  // 弹窗内页签归属（有值 = 仅在该页签激活时显示；页签标题文本，旧数据无此字段 = 所有页签显示）
  belongTab?: string
  // 弹窗级锚点（创建于页签栏/标题等固定区）：不随页签过滤，弹窗所有页签内均显示
  modalLevel?: boolean
  // 关联需求编码（设置页已录入的 REQ-XXXX，说明弹窗标题栏可改，说明列表可按此筛选）
  reqCode?: string
  // 锚定字段标签（弹窗内锚点）：如"支座型式"——渲染时实时按该字段元素定位，
  // 从根本上解决不同电脑弹窗宽度/行高差异导致的锚点漂移；找不到字段时回退 x/y 坐标
  anchorLabel?: string
  // 相对锚定字段左上角的偏移（拖动更新）；缺省 = 字段右上角标准贴附
  ax?: number
  ay?: number
}

const route = useRoute()
const AUTHOR = 'YanBilian'

// 附件预览独立页签（/preview-docx、/preview-xlsx）：不渲染评论层，保持预览页面纯净
const isPreviewPage = computed(() => route.path === '/preview-docx' || route.path === '/preview-xlsx')

// 检测 Ant Design 弹窗（Modal）打开状态：弹窗打开时隐藏页面级评论图标与说明列表，
// 弹窗上的右键新建评论会自动归属到该弹窗（belongModal = 弹窗标题）
const modalOpen = ref(false)
const activeModalTitle = ref('')
// 弹窗内当前激活页签（如「基础信息」「承灾体普查表」；无页签弹窗为空串）
const activeModalTab = ref('')
let modalObserver: MutationObserver | null = null
let modalPollTimer: number | undefined


function visibleModalElFn(): HTMLElement | null {
  for (const w of document.querySelectorAll<HTMLElement>('.ant-modal-wrap')) {
    if (getComputedStyle(w).display !== 'none' && w.querySelector('.ant-modal')) return w
  }
  for (const w of document.querySelectorAll<HTMLElement>('.ant-modal-confirm-wrap')) {
    if (getComputedStyle(w).display !== 'none') return w
  }
  return null
}

function refreshModalState() {
  const w = visibleModalElFn()
  const open = !!w
  if (open) {
    const t = w.querySelector('.ant-modal-title')?.textContent?.trim() || '当前弹窗'
    if (t !== activeModalTitle.value) activeModalTitle.value = t
    // 激活页签：供弹窗锚点按页签过滤（belongTab）与跳转切页签
    const tab = (w.querySelector('.ant-tabs-tab-active .ant-tabs-tab-btn') as HTMLElement | null)?.textContent?.trim()
      || (w.querySelector('.ant-tabs-tab-active') as HTMLElement | null)?.textContent?.trim()
      || ''
    if (tab !== activeModalTab.value) activeModalTab.value = tab
    ensureModalRectTracking() // 弹窗打开/切换/尺寸变化：重启矩形跟踪（幂等）
    scrollHostTick.value++ // 重找弹窗内滚动容器（tab 切换激活的容器会变化）
  }
  if (open !== modalOpen.value) {
    modalOpen.value = open
    if (open) {
      // 自动化流程进行中（点击列表项自动开弹窗）：不要清掉即将/刚打开的详情，避免竞态吞掉气泡
      if (!pendingOpenId.value) closeAll()
    } else { activeModalTitle.value = ''; activeModalTab.value = '' }
  }
}

const marks = ref<PcMark[]>([])
const storageKey = computed(() => `page-comments:${route.path}`)

// 新建气泡
const composer = reactive({
  show: false,
  x: 0,
  y: 0,
  text: '',
  images: [] as string[],
  files: [] as PcFile[],
  targetEl: null as HTMLElement | null, // 右键命中的元素（提交时反查锚定字段）
})
const emojiOpen = ref(false)
const emojiList = ['😀', '😅', '👍', '👎', '🙏', '🎉', '❤️', '🔥', '✅', '❌', '⚠️', '💡', '📌', '🤔', '😂', '😮']

// 详情气泡
const detail = reactive({
  mark: null as PcMark | null,
  reply: '',
  replyImages: [] as string[],
  replyFiles: [] as PcFile[],
})
const replyFocused = ref(false)
const previewSrc = ref('')

// 右侧列表（位置可拖动）；默认收起，仅显示圆形按钮
const sideCollapsed = ref(true)
const listFilter = ref<'all' | 'unresolved' | 'resolved' | 'none'>('unresolved') // 默认只看未完成（待办优先）；none=全部隐藏（演示场景）
const onlyCurrentPage = ref(false) // 仅显示当前页面（与四个状态选项叠加，非互斥）
const filterMenuOpen = ref(false)

// 侧栏自由定位（初始右上；拖动切换按钮改变）
const sidePos = reactive<{ x: number | null; y: number | null }>({ x: null, y: null })
const sideDrag = reactive({ active: false, startX: 0, startY: 0, origX: 0, origY: 0, moved: false })

const sidePositionStyle = computed(() => {
  if (sidePos.x == null) return {}
  return { right: 'auto', left: sidePos.x + 'px', top: sidePos.y + 'px' }
})


function onSideToggleDown(e: MouseEvent) {
  if (e.button !== 0) return
  sideDrag.active = true
  sideDrag.moved = false
  sideDrag.startX = e.clientX
  sideDrag.startY = e.clientY
  const el = document.querySelector('.pc-side') as HTMLElement | null
  const r = el?.getBoundingClientRect()
  sideDrag.origX = r?.left ?? 0
  sideDrag.origY = r?.top ?? 0
  e.preventDefault()
}

// 拖动结束后把按钮推回视口内（列表在左跟随）

function onSideDragMove(e: MouseEvent) {
  if (!sideDrag.active) return
  const dx = e.clientX - sideDrag.startX
  const dy = e.clientY - sideDrag.startY
  if (!sideDrag.moved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) sideDrag.moved = true
  if (!sideDrag.moved) return
  // 以整块为参照，右侧按钮不超出视口
  const el = document.querySelector('.pc-side') as HTMLElement | null
  const w = el?.offsetWidth || 340
  sidePos.x = Math.max(8, Math.min(sideDrag.origX + dx, window.innerWidth - w - 8))
  sidePos.y = Math.max(8, Math.min(sideDrag.origY + dy, window.innerHeight - 60))
}

function onSideDragEnd() {
  if (!sideDrag.active) return
  sideDrag.active = false
}

function onSideToggleClick() {
  if (sideDrag.moved) return // 拖动不触发收起
  // 自由定位下，收起/展开都会改变整块宽度：以按钮左缘为锚补偿，保证按钮视觉位置不动
  const toggle = document.querySelector('.pc-side-toggle') as HTMLElement | null
  const btnLeft = toggle ? Math.round(toggle.getBoundingClientRect().left) : null
  const wasFree = sidePos.x != null
  sideCollapsed.value = !sideCollapsed.value
  if (btnLeft == null || !wasFree) return
  nextTick(() => {
    const side = document.querySelector('.pc-side') as HTMLElement | null
    if (!side) return
    // 收起：整块只剩按钮(40px)，容器左缘对齐按钮左缘；展开：整块变宽，容器左缘左移(宽-40px)
    sidePos.x = sideCollapsed.value ? btnLeft : Math.max(8, btnLeft - (side.offsetWidth - 40))
  })
}

const filterOptions = computed(() => {
  const scope = onlyCurrentPage.value ? allMarks.value.filter((m) => m.pagePath === route.path) : allMarks.value
  return [
    { value: 'all' as const, label: '显示全部', count: scope.length as number | null },
    { value: 'unresolved' as const, label: '仅未完成', count: scope.filter((m) => !m.resolved).length as number | null },
    { value: 'resolved' as const, label: '仅已完成', count: scope.filter((m) => m.resolved).length as number | null },
    { value: 'none' as const, label: '全部不显示', count: null as number | null },
  ]
})

// 当前页面说明数（供“仅显示当前页面”展示）
const currentPageCount = computed(() => allMarks.value.filter((m) => m.pagePath === route.path).length)

const filterLabel = computed(() => {
  const base = filterOptions.value.find((o) => o.value === listFilter.value)?.label || '仅未完成'
  return onlyCurrentPage.value ? base + ' · 本页' : base
})

function applyFilter(v: 'all' | 'unresolved' | 'resolved' | 'none') {
  listFilter.value = v
  filterMenuOpen.value = false
}

// 当前页图标（含状态筛选；none 全部隐藏）
const currentPageMarks = computed(() => {
  if (listFilter.value === 'none') return []
  if (listFilter.value === 'unresolved') return marks.value.filter((m) => !m.resolved)
  if (listFilter.value === 'resolved') return marks.value.filter((m) => m.resolved)
  return marks.value
})

// 页面级图标（不含弹窗归属）
const pageMarks = computed(() => currentPageMarks.value.filter((m) => !m.belongModal))

// 弹窗归属图标（属于当前打开的弹窗标题；层级：modalLevel 固定区锚点=弹窗级所有页签显示，
// 内容区锚点按 belongTab 仅在所属页签显示；同样受筛选联动：none 全隐藏、仅未完成隐藏绿标等）
const modalMarks = computed(() => {
  if (listFilter.value === 'none') return []
  let arr = marks.value.filter((m) => m.belongModal && m.belongModal === activeModalTitle.value)
  if (activeModalTab.value) arr = arr.filter((m) => !m.belongTab || m.modalLevel || m.belongTab === activeModalTab.value)
  if (listFilter.value === 'unresolved') arr = arr.filter((m) => !m.resolved)
  if (listFilter.value === 'resolved') arr = arr.filter((m) => m.resolved)
  return arr
})

// 弹窗锚点渲染分组（修复：锚点位于滚动容器上方固定区（页签栏/标题等）时，teleport 进容器会被
// overflow 裁剪导致图标永远不可见；固定区锚点贴弹窗本体渲染，不随内容滚动）
// 新数据优先按 modalLevel（创建时已区固定区/内容区）；旧数据无该字段的回退坐标判定。
// 无滚动容器 = 无法区分，全部当作固定区贴弹窗本体（行为与旧版一致）
const modalMarksOnModal = computed(() => {
  if (!modalScrollHost.value) return modalMarks.value
  // modalLevel=true 明确弹窗级；其余（含 False/undefined）一律按当前坐标动态判定：
  // 锚点可拖动，归类须跟随坐标走，兼容“创建时内容区、后被拖到固定区”的锚点（否则负 top 被滚动容器裁剪、随滚动飘走）
  return modalMarks.value.filter((m) => m.modalLevel === true || m.y - scrollHostOffset.value.y < 0)
})
// 滚动内容区锚点（teleport 进滚动容器，随内容滚动：如普查表内字段说明）
const modalMarksInHost = computed(() => {
  if (!modalScrollHost.value) return []
  return modalMarks.value.filter((m) => m.modalLevel !== true && m.y - scrollHostOffset.value.y >= 0)
})

// 弹窗 wrap 元素（响应 modalOpen），供 teleport（落到 .ant-modal 本体上）
const visibleModalEl = computed<HTMLElement | null>(() => {
  if (!modalOpen.value) return null
  const wrap = visibleModalElFn()
  return (wrap?.querySelector('.ant-modal') as HTMLElement) || wrap
})

// 弹窗内可滚动内容容器（如普查表页签的 .survey-form）：弹窗锚点 teleport 到它内部，
// 锚点即可跟随内容滚动（如“分段数量”字段的说明，滚动后仍贴在该字段附近）。
// 取弹窗 body 内可滚动的最深子元素（scrollHeight 明显大于自身），找不到则退回弹窗本体（行为与旧版一致）
// 滚动容器变更 tick：tab 切换/弹窗内容变化后重找滚动容器（computed 在轮询时重算，无响应式依赖则不会更新）
const scrollHostTick = ref(0)

const modalScrollHost = computed<HTMLElement | null>(() => {
  void scrollHostTick.value // 依赖 tick：refreshModalState 轮询驱动重新求值
  const modal = visibleModalEl.value
  if (!modal) return null
  const body = modal.querySelector('.ant-modal-body') as HTMLElement | null
  if (!body) return null
  const hosts = [body, ...body.querySelectorAll<HTMLElement>('*')].filter((el) => {
    if (!el.offsetHeight) return false
    const cs = getComputedStyle(el)
    return /(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 8
  })
  if (!hosts.length) return null
  // 优先最深（内部区域如页签面板），其次最大
  const host = hosts.reduce((deepest, cur) => {
    const dDepth = deepest.contains(cur) ? 1 : 0
    const cDepth = cur.contains(deepest) ? -1 : 0
    if (dDepth + cDepth > 0) return cur
    return cur.scrollHeight >= deepest.scrollHeight ? cur : deepest
  })
  // 锚点 absolute 定位需以滚动容器为基准才能随内容滚动；容器自身无定位时补 relative（不影响布局）
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
  return host
})

// 滚动容器相对弹窗的布局偏移：锚点存储为「内容坐标」（弹窗坐标 + 创建时滚动量），
// teleport 到滚动容器内渲染时扣除容器偏移；未滚动时与旧坐标系完全一致
const scrollHostOffset = computed(() => {
  const host = modalScrollHost.value
  const modal = visibleModalEl.value
  if (!host || !modal) return { x: 0, y: 0 }
  const hr = host.getBoundingClientRect()
  const mr = modal.getBoundingClientRect()
  return { x: hr.left - mr.left, y: hr.top - mr.top }
})

/* ============ 弹窗内锚点的"字段锚定"模式 ============ */
// 起因：锚点存弹窗像素坐标，不同电脑弹窗宽度/行高不同（三列表单位置随之变化），坐标固定导致锚点漂到别的字段。
// 方案：锚点记录目标字段标签文本（如"支座型式"），渲染时实时按字段元素定位——任何设备精确贴附同字段。

// 从任意元素向上找"带标签的字段容器"（最多 4 层），返回 { el, label, rect }
// 覆盖两类结构：antd 表单（.ant-form-item + label）/ 资料卡表格（.ant-table-cell + .card-cell-label，值格无标签时沿行找前格标签）
// px/py（右键点视口坐标）兜底：元素路径找不到时（点在字段行间隙/展开控件/空白处），
// 按坐标就近锚定最近的可见字段——只要有可见字段就能锚定，避免落回纯坐标锚点在跨设备上漂移
function findAnchorField(from: HTMLElement | null, px?: number, py?: number): { el: HTMLElement; label: string; rect: DOMRect } | null {
  let cur: HTMLElement | null = from
  for (let i = 0; cur && i < 4; i++) {
    const cell = cur.closest<HTMLElement>('.ant-form-item, .survey-cell, .ant-table-cell')
    if (cell) {
      const labelEl = cell.querySelector<HTMLElement>('.ant-form-item-label label, .ant-form-item-label, label, .survey-label, .card-cell-label')
      if (labelEl) {
        const text = (labelEl.textContent || '').replace(/[*＊\s：:]/g, '')
        if (text) return { el: cell, label: text, rect: cell.getBoundingClientRect() }
      }
      // 值单元格无标签（如资料卡表格）：同表行内取前一列标签单元格
      const rowLabel = cell.closest('tr')?.querySelector<HTMLElement>('.card-cell-label, .ant-form-item-label, label')
      const rowText = (rowLabel?.textContent || '').replace(/[*＊\s：:]/g, '')
      if (rowText) return { el: cell, label: rowText, rect: cell.getBoundingClientRect() }
    }
    cur = cur.parentElement
  }
  // 坐标就近兜底：在当前弹窗可见字段里找距右键点最近的（点到矩形最近点欧氏距离，同距取先遇）。
  // 仅考虑可见容器（offsetParent 非空，排除非激活页签的隐藏 DOM）；距离上限 260px 防止点在远离任何字段的空白乱锚
  if (px != null && py != null && visibleModalEl.value) {
    const cells = [...visibleModalEl.value.querySelectorAll<HTMLElement>('.survey-cell, .ant-form-item')]
      .filter((c) => c.offsetParent !== null)
    let best: { el: HTMLElement; label: string; d: number } | null = null
    for (const c of cells) {
      const lab = c.querySelector<HTMLElement>('.ant-form-item-label label, .survey-label, .card-cell-label, .ant-form-item-label, label')
      const text = (lab?.textContent || '').replace(/[*＊\s：:]/g, '')
      if (!text) continue
      const r = c.getBoundingClientRect()
      if (r.width < 8 || r.height < 8) continue
      const cx = Math.max(r.left, Math.min(px, r.right))
      const cy = Math.max(r.top, Math.min(py, r.bottom))
      const d = Math.hypot(px - cx, py - cy)
      if (!best || d < best.d) best = { el: c, label: text, d }
    }
    if (best && best.d < 260) return { el: best.el, label: best.label, rect: best.el.getBoundingClientRect() }
  }
  return null
}

// 按标签文本在弹窗内找字段元素（按 tick 缓存，一次布局周期内复用）
let anchorFieldCacheTick = -1
let anchorFieldCache = new Map<string, HTMLElement | null>()
function getAnchorFieldEl(label: string): HTMLElement | null {
  if (anchorFieldCacheTick !== scrollHostTick.value) {
    anchorFieldCacheTick = scrollHostTick.value
    anchorFieldCache = new Map()
  }
  if (anchorFieldCache.has(label)) return anchorFieldCache.get(label) || null
  const modal = visibleModalEl.value
  let el: HTMLElement | null = null
  if (modal) {
    const labelSel = ['.card-cell-label', '.survey-label', '.ant-form-item-label', 'label'].join(',')
    const labelEls = [...modal.querySelectorAll<HTMLElement>(labelSel)]
    const txt = (l: HTMLElement) => (l.textContent || '').replace(/[*＊\s：:]/g, '')
    // 可见优先：同名标签可能同时出现在非激活页签（antd tabs 保留隐藏 DOM，如"道路名称"基础信息/普查表都有），
    // 隐藏页签的 rect 全 0，锚过去图标会飞到弹窗左上角；先找可见匹配，找不到再全域兜底
    const labelEl = labelEls.find((l) => txt(l) === label && l.offsetParent !== null) || labelEls.find((l) => txt(l) === label)
    el = (labelEl?.closest<HTMLElement>('.ant-form-item, .survey-cell, .ant-table-cell')) || null
  }
  anchorFieldCache.set(label, el)
  return el
}

// 锚定字段锚点渲染 left/top（相对滚动容器的"内容坐标"）：字段 rect − host rect + 当前滚动量 + 相对字段偏移。
// 注意容器内 absolute 子元素随滚动上移（top 是内容坐标），视觉差值必须补 scrollTop 才贴得住；
// 水平方向无滚动直取差值。响应式信号：hostScrollTop（滚动即时）+ scrollHostTick（300ms 轮询驱动布局变化）
function anchorHostXY(m: PcMark): { left: string; top: string } | null {
  void scrollHostTick.value
  void hostScrollTop.value
  if (!m.anchorLabel) return null
  const field = getAnchorFieldEl(m.anchorLabel)
  const host = modalScrollHost.value
  if (!field || !host) return null
  const fr = field.getBoundingClientRect()
  const hr = host.getBoundingClientRect()
  const ax = m.ax ?? fr.width - 46 // 缺省：字段右上角（图标宽40，内收 6）
  const ay = m.ay ?? -7
  return { left: Math.round(fr.left - hr.left + ax) + 'px', top: Math.round(fr.top - hr.top + host.scrollTop + ay) + 'px' }
}

// 弹窗矩形（响应式）：弹窗打开动画期间逐帧刷新，位置稳定后自动停帧。
// 不能在 computed 里一次性读 rect——打开瞬间取到的是动画起始的瞬时矩形，导致气泡错位且永不重算
const modalRect = reactive({ left: 0, top: 0, width: 0, height: 0, ready: false })
let modalRectRaf: number | null = null
let modalRectStable = 0
let modalRectKey = ''

function refreshModalRect() {
  const wrap = visibleModalElFn()
  const el = (wrap?.querySelector('.ant-modal') as HTMLElement) || wrap
  if (!el) { modalRect.ready = false; return }
  const r = el.getBoundingClientRect()
  modalRect.left = r.left
  modalRect.top = r.top
  modalRect.width = r.width
  modalRect.height = r.height
  modalRect.ready = r.width > 0 && r.height > 0
}

function trackModalRect() {
  refreshModalRect()
  const key = modalRect.ready
    ? [Math.round(modalRect.left), Math.round(modalRect.top), Math.round(modalRect.width), Math.round(modalRect.height)].join(',')
    : 'null'
  if (key === modalRectKey) modalRectStable++
  else { modalRectStable = 0; modalRectKey = key }
  if (modalRectStable > 30) { modalRectRaf = null; return } // 约0.5s无变化：动画/布局已稳定，停帧
  modalRectRaf = requestAnimationFrame(trackModalRect)
}

function ensureModalRectTracking() {
  if (modalRectRaf == null) {
    modalRectStable = 0
    modalRectKey = ''
    modalRectRaf = requestAnimationFrame(trackModalRect)
  }
}

function stopModalRectTracking() {
  if (modalRectRaf != null) { cancelAnimationFrame(modalRectRaf); modalRectRaf = null }
}

// 弹窗内详情气泡定位（fixed 视口坐标）：
// - 统一放图标右下侧（右侧 30px、下方 8px），可溢出弹窗显示（fixed 层级高于弹窗/遮罩）；仅按视口收敛防丢
// - 内容区锚点需减 scrollTop 换算当前视觉位置：scrollTop 非响应式，须由捕获监听驱动 hostScrollTop
//   在此重算，否则气泡位置停在打开瞬间（自动滚动/autoScroll 后不跟手，与图标脱节）
const hostScrollTop = ref(0)
// 捕获阶段捕获一切滚动事件（scroll 不冒泡）：弹窗滚动容器滚动时同步 hostScrollTop，
// 供 modalDetailStyle 重算（详情气泡贴住锚点，不停在打开瞬间的旧位置）
function onCaptureScroll() {
  const st = modalScrollHost.value?.scrollTop || 0
  if (st !== hostScrollTop.value) hostScrollTop.value = st
}
// 页签切换等场景滚动容器会换成另一个元素（新容器 scrollTop 归零且无 scroll 事件），
// must 同步：否则气泡用旧容器的 scrollTop 计算位置，飘到视口外
watch(modalScrollHost, (h) => { hostScrollTop.value = h?.scrollTop || 0 })

// 锚点当前视觉坐标（弹窗相对）：字段锚定锚点按字段元素实时取（跨设备一致），
// 其余按存储内容坐标换算（内容区减当前滚动量，固定区直取）
// 锚点当前视觉坐标（视口坐标系）：字段锚定锚点按字段元素实时取（跨设备一致），
// 其余换算为弹窗相对坐标。modalDetailStyle 内会加弹窗左上角转视口坐标
// 锚点当前视觉坐标（弹窗相对坐标系，与 modalDetailStyle 的 L/T 基准一致）：
// 字段锚定锚点按字段元素实时取（跨设备一致），其余换算内容坐标；modalRect 为弹窗矩形（响应式跟踪）
function markVisualXY(m: PcMark): { x: number; y: number } {
  void scrollHostTick.value
  void hostScrollTop.value
  const host = modalScrollHost.value
  if (m.anchorLabel && host) {
    const anchorEl = getAnchorFieldEl(m.anchorLabel)
    if (anchorEl) {
      const fr = anchorEl.getBoundingClientRect()
      const ax = m.ax ?? fr.width - 46
      const ay = m.ay ?? -7
      // 弹窗相对坐标：字段视口位置 − modalRect（与气泡的 L/T 同基准，避免双基准漂移）
      return { x: fr.left - modalRect.left + ax, y: fr.top - modalRect.top + ay }
    }
  }
  const fixedMark = !host || m.modalLevel === true || m.y - scrollHostOffset.value.y < 0
  return { x: fixedMark ? m.x : m.x - (host?.scrollLeft || 0), y: fixedMark ? m.y : m.y - hostScrollTop.value }
}
const modalDetailStyle = computed(() => {
  if (!detail.mark) return {}
  const m = detail.mark
  const { x: ax, y: ay } = markVisualXY(m) // 弹窗相对坐标
  // 统一放图标右下侧（右侧 30px、下方 8px），可溢出弹窗显示（fixed 层级高于弹窗/遮罩）。
  // 图标靠视口右侧（如第三列字段）：气泡左上角仍钉在图标右下侧，宽度收缩到视口内（min 260），
  // 不再整体翻转到图标左侧（与图标脱节几百像素、视觉乱飘）；视口太窄放不下时才退图标左侧
  const L = modalRect.ready ? modalRect.left : 0
  const T = modalRect.ready ? modalRect.top : 0
  const vw = window.innerWidth
  const vh = window.innerHeight
  const iconViewX = L + ax + detailOffset.x // 图标视口 x（弹窗左缘 + 弹窗相对 x）
  const availW = vw - 8 - (iconViewX + 30) // 图标右侧到视口右缘可用宽
  let x = ax + 30 + detailOffset.x
  let y = ay + 8 + detailOffset.y
  let bw = 420
  if (availW >= 300 && availW < 420) bw = availW // 可容收缩：钉住左上角收缩宽度
  else if (availW < 300) {
    // 图标右侧容不下 300：退图标左侧（左上角贴图标左缘），仍不够再限左缘
    x = Math.max(8 - L, ax - 438) + detailOffset.x
    const leftAvail = iconViewX - 8
    if (leftAvail < 300 && leftAvail >= 200) bw = Math.min(420, leftAvail)
  }
  if (T + y + 400 > vh) y = Math.max(8, vh - T - 408) + detailOffset.y // 屏底不足：上收到屏内（极端情况，保可见优先）
  return { left: L + x + 'px', top: T + y + 'px', ...(bw !== 420 ? { width: bw + 'px' } : {}) }
})

const createInputRef = ref<HTMLTextAreaElement>()
const imageInputRef = ref<HTMLInputElement>()
const fileInputRef = ref<HTMLInputElement>()
const composerRef = ref<HTMLElement>()
const detailRef = ref<HTMLElement>()

function loadMarks() {
  // API 模式下 marks 从服务器全量数据同步（loadAllMarks），本地 key 仅作降级兜底
  if (apiMode.value) { marks.value = allMarks.value.filter((m) => m.pagePath === route.path); return }
  try {
    // 当前页 marks 仍写入独立 key；读取时聚合全部页面
    marks.value = JSON.parse(localStorage.getItem(storageKey.value) || '[]')
    if (Array.isArray(marks.value)) {
      marks.value.forEach((m) => {
        if (!m.pagePath) m.pagePath = route.path
        m.pageTitle = pageTitleOf(m.pagePath)
      })
    }
  } catch {
    marks.value = []
  }
}

function pageTitleOf(path: string) {
  // 优先取路由表中文标题
  try {
    const r = router.resolve(path)
    const t = (r?.meta?.title || (r?.matched?.[r.matched.length - 1]?.meta?.title)) as string | undefined
    if (t) return t
  } catch { /* ignore */ }
  return decodeURIComponent(path.replace(/^\//, '').split('/').pop() || '当前页') || '当前页'
}

// localStorage 中全部评论键
function allCommentKeys(): string[] {
  const keys: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith('page-comments:')) keys.push(k)
  }
  return keys
}

// 全部页面的说明（用于右侧列表 + 图标渲染）
const allMarks = ref<PcMark[]>([])

/* ============ 多人共享模式：评论读写走服务端 API，SSE 实时同步 ============
 * - 同源部署：请求发到当前域名（dev 代理到 5280 / 生产 nginx 转发到本机 5280）
 * - 首次运行：把本机 localStorage 旧数据迁移上服务器（幂等：按 id 去重，已在服务器的不再上传；上传成功后本地 key 清除）
 * - 服务不可用：自动降级回 localStorage 单机模式（现有行为不变）
 * - SSE：他人增删改实时推送到本端并刷新列表/图标 ============ */
const apiMode = ref(false) // 是否已联通共享服务
// API 基址：跟随应用部署前缀（base /stdqs/），dev 由 vite 代理、生产由 nginx 转发
const API_BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '') + '/api'

async function apiFetch(path: string, init?: RequestInit) {
  const res = await fetch(API_BASE + path, { headers: { 'Content-Type': 'application/json' }, ...init })
  if (!res.ok) throw new Error(`API ${res.status}`)
  return res.json() as Promise<PcMark[] | PcMark | { ok: boolean }>
}

/* ============ 设置面板：需求编码录入（来源 dqs-pm 需求管理页非草稿需求，全员共享） ============ */
const settingsOpen = ref(false)
const reqCodes = ref<string[]>([]) // 已录入的需求编码（共享设置）
const reqPanel = reactive({ loading: false, error: '', list: [] as { id: string; code: string; title: string }[] })
const SETTINGS_LS_KEY = 'page-comments-settings' // 非 apiMode 降级本地存储
let lastSettingsWriteAt = 0

interface DqsRequirement {
  id: string
  seq?: string | number
  title?: string
  reqStatus?: string
  createdAt?: string
  insertedAt?: number
}

function toggleSettings() {
  settingsOpen.value = !settingsOpen.value
  if (settingsOpen.value) {
    filterMenuOpen.value = false
    if (!reqPanel.list.length && !reqPanel.error) loadRequirementOptions()
  }
}

// 编码 → 需求名称映射（下拉选项悬停提示用；数据随组件挂载预加载，与设置面板解耦）
const reqTitleMap = computed(() => {
  const m = new Map<string, string>()
  reqPanel.list.forEach((r) => m.set(r.code, r.title))
  return m
})

// 编码完整提示（编码 + 名称）：悬浮显示用；名称缺失时退化为仅编码
function reqTip(code: string): string {
  const t = reqTitleMap.value.get(code)
  return t ? `${code} ${t}` : code
}

// 添加顺序比较器：与需求管理页 RequirementsView.byAddedDesc 完全一致
// （createdAt 倒序 → insertedAt 倒序 → seq 数字倒序 → seq 字符串兜底）
function byAddedDescReq(a: DqsRequirement, b: DqsRequirement): number {
  const ca = a.createdAt || ''
  const cb = b.createdAt || ''
  if (ca !== cb) return ca < cb ? 1 : -1
  const ia = a.insertedAt ?? 0
  const ib = b.insertedAt ?? 0
  if (ia !== ib) return ib - ia
  const na = parseInt(String(a.seq ?? ''), 10)
  const nb = parseInt(String(b.seq ?? ''), 10)
  if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return nb - na
  return String(a.seq || '').localeCompare(String(b.seq || ''))
}

// 拉取非草稿需求并按需求页同款算法计算 REQ-XXXX 编码（codeNoMap：最新添加 = 总数）
async function loadRequirementOptions() {
  reqPanel.loading = true
  reqPanel.error = ''
  try {
    // 相对路径：线上与项目管理系统同源（/dqs-pm/api/...）；本地 dev 由 vite 代理转发到 5179
    const res = await fetch('/dqs-pm/api/requirements')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const rows = (await res.json()) as DqsRequirement[]
    const all = rows.slice().sort(byAddedDescReq)
    const codeOf = new Map<string, string>()
    all.forEach((r, i) => codeOf.set(r.id, 'REQ-' + String(all.length - i).padStart(4, '0')))
    reqPanel.list = all
      .filter((r) => (r.reqStatus || '') !== '草稿')
      .map((r) => ({ id: r.id, code: codeOf.get(r.id) || 'REQ-0000', title: String(r.title || '') }))
      // 按编码数字降序：新需求（编码大）排最前，方便优先录入最新需求
      .sort((a, b) => parseInt(b.code.slice(4), 10) - parseInt(a.code.slice(4), 10))
  } catch {
    reqPanel.error = '需求服务连接失败，请确认项目管理系统后端可用'
    reqPanel.list = []
  } finally {
    reqPanel.loading = false
  }
}

// 列表内已录入数（面板头部“已录入 N/M”展示用）
const linkedCount = computed(() => reqPanel.list.filter((r) => reqCodes.value.includes(r.code)).length)

// 编码下拉选项 label：编码右侧直接显示需求名称（不再用 title 浮窗；无名称时仅编码）
function reqOptionLabel(code: string): ReturnType<typeof h> {
  const title = reqTitleMap.value.get(code)
  if (!title) return h('span', { class: 'pc-req-opt-label' }, [h('span', { class: 'pc-req-opt-code' }, code)])
  return h('span', { class: 'pc-req-opt-label' }, [
    h('span', { class: 'pc-req-opt-code' }, code),
    h('span', { class: 'pc-req-opt-title' }, title),
  ])
}

// 说明列表的需求编码筛选（空 = 全部；选项含“全部”+ 已录入编码，label 直接显示编码+名称）
const reqFilter = ref<string | undefined>(undefined)
const listReqFilterOptions = computed(() => [
  { label: '全部', value: '' },
  ...reqCodes.value.map((c) => ({ label: reqOptionLabel(c), value: c })),
])

function toggleReqCode(code: string) {
  const i = reqCodes.value.indexOf(code)
  if (i >= 0) reqCodes.value.splice(i, 1)
  else reqCodes.value.push(code)
  saveReqCodes()
}

async function loadSettings() {
  if (apiMode.value) {
    try {
      const s = (await apiFetch('/comment-settings')) as { linkedReqCodes?: string[] }
      reqCodes.value = Array.isArray(s.linkedReqCodes) ? s.linkedReqCodes : []
      return
    } catch { /* 服务不可用 → 降级本地存储 */ }
  }
  try {
    const s = JSON.parse(localStorage.getItem(SETTINGS_LS_KEY) || '{}')
    reqCodes.value = Array.isArray(s.linkedReqCodes) ? s.linkedReqCodes : []
  } catch {
    reqCodes.value = []
  }
}

async function saveReqCodes() {
  const payload = { linkedReqCodes: [...reqCodes.value] }
  lastSettingsWriteAt = Date.now()
  if (apiMode.value) {
    try {
      await apiFetch('/comment-settings', { method: 'PUT', body: JSON.stringify(payload) })
      return
    } catch {
      message.warning('已录入编码未能同步到共享服务器，已保留在本机')
    }
  }
  try { localStorage.setItem(SETTINGS_LS_KEY, JSON.stringify(payload)) } catch { /* 存储满：静默 */ }
}

// 旧数据迁移：本机 localStorage → 服务器（仅上传服务器还没有的）
async function migrateLocalToServer() {
  const localAll: PcMark[] = []
  for (const k of allCommentKeys()) {
    const arr = JSON.parse(localStorage.getItem(k) || '[]') as PcMark[]
    const path = k.replace('page-comments:', '')
    arr.forEach((m) => { if (!m.pagePath) m.pagePath = path; localAll.push(m) })
  }
  if (!localAll.length) return { migrated: 0, serverTotal: readAllFromServer.value.length }
  const existingIds = new Set(readAllFromServer.value.map((m) => m.id))
  let migrated = 0
  for (const m of localAll) {
    if (existingIds.has(m.id)) continue
    m.pageTitle = pageTitleOf(m.pagePath)
    try {
      await apiFetch('/comment-marks', { method: 'POST', body: JSON.stringify({ mark: m }) })
      migrated++
    } catch { /* 迁移失败不阻塞：下次再试 */ }
  }
  // 迁移成功后清除本地旧 key（幂等）；部分成功只清已上传的
  if (migrated > 0 && migrated === localAll.filter((m) => !existingIds.has(m.id)).length) {
    for (const k of allCommentKeys()) localStorage.removeItem(k)
  }
  return { migrated, serverTotal: readAllFromServer.value.length }
}

const readAllFromServer = ref<PcMark[]>([]) // 服务器全量数据缓存

async function loadAllFromServer() {
  try {
    const rows = (await apiFetch('/comment-marks')) as PcMark[]
    rows.forEach((m) => { m.pageTitle = pageTitleOf(m.pagePath || '') })
    readAllFromServer.value = rows
    allMarks.value = rows
    marks.value = rows.filter((m) => m.pagePath === route.path)
    if (!apiMode.value) {
      apiMode.value = true
      await migrateLocalToServer() // 首次联通后迁移旧数据
      if (readAllFromServer.value.length) {
        const rows2 = (await apiFetch('/comment-marks')) as PcMark[]
        rows2.forEach((m) => { m.pageTitle = pageTitleOf(m.pagePath || '') })
        readAllFromServer.value = rows2
        allMarks.value = rows2
        marks.value = rows2.filter((m) => m.pagePath === route.path)
      }
    }
  } catch {
    apiMode.value = false // 服务不可用 → 降级 localStorage
  }
}

// SSE：他人的增删改实时同步
let commentSSE: EventSource | null = null
let lastLocalWriteAt = 0 // 本端最近一次落库时间：短窗口内忽略广播（避免自己触发全量拉取）
function connectCommentSSE() {
  if (commentSSE) return
  try {
    commentSSE = new EventSource(API_BASE + '/comment-events')
    commentSSE.onmessage = (ev) => {
      if (!apiMode.value) return
      // 设置变更（他人在设置页录入/取消需求编码）→ 实时同步共享设置
      try {
        const data = JSON.parse(ev.data || '{}')
        if (data && data.action === 'settings') {
          if (Date.now() - lastSettingsWriteAt < 1500) return // 自己刚保存：本地已是最新
          loadSettings()
          return
        }
      } catch { /* 消息体非 JSON：忽略，按评论数据刷新处理 */ }
      if (Date.now() - lastLocalWriteAt < 1500) return // 自己刚写：本地已是最新
      loadAllFromServer() // 轻量全量刷新（评论数据量小，简单可靠）
    }
    commentSSE.onerror = () => { /* EventSource 自动重连 */ }
  } catch { /* 不支持 SSE：静默降级为无实时（手动刷新页面时同步） */ }
}

// 单条写入服务器（乐观更新：先改本地状态再异步落库；写完成后再全量同步，确保拉到新数据不覆盖）
async function persistMark(mark: PcMark, action: 'create' | 'update') {
  if (!apiMode.value) return
  lastLocalWriteAt = Date.now()
  try {
    if (action === 'create') await apiFetch('/comment-marks', { method: 'POST', body: JSON.stringify({ mark }) })
    else await apiFetch(`/comment-marks/${encodeURIComponent(mark.id)}`, { method: 'PUT', body: JSON.stringify({ mark }) })
    // 关键：写成功后再同步。若写入前拉取会返回旧数据覆盖本地乐观更新（发送后评论消失）
    await loadAllFromServer()
  } catch {
    lastLocalWriteAt = 0
    Modal.error({ title: '保存到共享服务器失败', content: '评论已保留在本机，稍后会自动重试同步' })
  }
}

async function deleteMarkRemote(id: string) {
  if (!apiMode.value) return
  lastLocalWriteAt = Date.now()
  try {
    await apiFetch(`/comment-marks/${encodeURIComponent(id)}`, { method: 'DELETE' })
    await loadAllFromServer()
  } catch {
    lastLocalWriteAt = 0
    Modal.error({ title: '从共享服务器删除失败', content: '请刷新页面重试' })
  }
}

function loadAllMarks() {
  if (apiMode.value) { loadAllFromServer(); return }
  const list: PcMark[] = []
  allCommentKeys().forEach((k) => {
    try {
      const arr = JSON.parse(localStorage.getItem(k) || '[]')
      const path = k.replace('page-comments:', '')
      if (Array.isArray(arr)) {
        arr.forEach((m) => {
          if (!m.pagePath) m.pagePath = path
          m.pageTitle = pageTitleOf(m.pagePath) // 始终刷新为中文标题
          list.push(m)
        })
      }
    } catch { /* ignore */ }
  })
  allMarks.value = list
}

function saveMarks() {
  if (apiMode.value) return // API 模式：变更由 persistMark 逐条落库+写后同步，此处无需再拉取（避免竞态覆盖乐观更新）
  try {
    localStorage.setItem(storageKey.value, JSON.stringify(marks.value))
    loadAllMarks()
  } catch {
    alert('保存失败：附件过大导致本地存储超限，请减少图片数量')
  }
}

function uid() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

// ---------- 气泡拖动 ----------
const drag = reactive({
  active: false,
  target: '' as '' | 'create' | 'detail',
  offsetX: 0,
  offsetY: 0,
})

// 详情气泡独立位移（相对默认位置）
const detailOffset = reactive({ x: 0, y: 0 })
const dragOrigin = reactive({ x: 0, y: 0 })
const basePos = reactive({ detailX: 0, detailY: 0 })

function startDrag(e: MouseEvent, target: 'create' | 'detail') {
  const el = e.currentTarget as HTMLElement
  const handle = (target === 'create') ? el.querySelector('.pc-create-bar') : el.querySelector('.pc-detail-head')
  if (!handle || !handle.contains(e.target as Node)) return
  if ((e.target as HTMLElement).closest('button, .pc-tool, .pc-send, .ant-select, .ant-select-dropdown')) return
  drag.active = true
  drag.target = target
  if (target === 'create') {
    drag.offsetX = e.clientX - composer.x
    drag.offsetY = e.clientY - composer.y
  } else {
    // 捕获当前渲染位置与默认基准位置，拖动时只累计偏移
    const rect = detailRef.value?.getBoundingClientRect()
    const dx = (rect?.left ?? 0) - detailOffset.x
    const dy = (rect?.top ?? 0) - detailOffset.y
    drag.offsetX = e.clientX - (rect?.left ?? 0)
    drag.offsetY = e.clientY - (rect?.top ?? 0)
    dragOrigin.x = detailOffset.x
    dragOrigin.y = detailOffset.y
    basePos.detailX = dx
    basePos.detailY = dy
  }
  e.preventDefault()
}

function onDragMove(e: MouseEvent) {
  if (!drag.active) return
  if (drag.target === 'create') {
    composer.x = Math.max(8, Math.min(e.clientX - drag.offsetX, window.innerWidth - 348))
    composer.y = Math.max(8, Math.min(e.clientY - drag.offsetY, window.innerHeight - 120))
  } else if (drag.target === 'detail') {
    detailOffset.x = dragOrigin.x + (e.clientX - drag.offsetX - basePos.detailX)
    detailOffset.y = dragOrigin.y + (e.clientY - drag.offsetY - basePos.detailY)
  }
}

function endDrag() {
  drag.active = false
  drag.target = ''
}

// ---------- 图标拖动（重新定位锚点，详情气泡跟随移动） ----------
const markDrag = reactive({
  active: false,
  id: '',
  startX: 0,
  startY: 0,
  origX: 0,
  origY: 0,
  origAX: null as number | null, // 锚定字段锚点的拖动起始 ax（null = 非锚定/无偏移）
  origAY: null as number | null,
  moved: false,
})

function onMarkMouseDown(e: MouseEvent, mark: PcMark) {
  if (e.button !== 0) return
  markDrag.active = true
  markDrag.id = mark.id
  markDrag.startX = e.clientX
  markDrag.startY = e.clientY
  markDrag.origX = mark.x
  markDrag.origY = mark.y
  // 锚定字段锚点：缺省 ax/ay（右上角贴附）初始化为字段宽派生值，拖动一次性基准
  const fieldEl = mark.anchorLabel ? getAnchorFieldEl(mark.anchorLabel) : null
  if (mark.anchorLabel) {
    markDrag.origAX = mark.ax ?? (fieldEl?.getBoundingClientRect().width || 200) - 46
    markDrag.origAY = mark.ay ?? -7
  } else {
    markDrag.origAX = null
    markDrag.origAY = null
  }
  markDrag.moved = false
  e.preventDefault()
}

// 拖动到弹窗滚动容器内锚点渲染样式：有 anchorLabel 且字段存在 → 按字段元素定位（跨设备一致）；
// 否则回退内容坐标模式
function markHostStyle(m: PcMark): Record<string, string> {
  const anchor = anchorHostXY(m)
  if (anchor) return anchor
  return { left: m.x - scrollHostOffset.value.x + 'px', top: m.y - scrollHostOffset.value.y + 'px' }
}

function onMarkDragMove(e: MouseEvent) {
  if (!markDrag.active) return
  const dx = e.clientX - markDrag.startX
  const dy = e.clientY - markDrag.startY
  if (!markDrag.moved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) markDrag.moved = true
  if (!markDrag.moved) return
  const mark = marks.value.find((m2) => m2.id === markDrag.id)
  if (!mark) return
  mark.x = Math.max(0, markDrag.origX + dx)
  mark.y = Math.max(0, markDrag.origY + dy)
  // 字段锚定锚点：按拖动起点基准一次性更新相对字段偏移 ax/ay（x/y 仅作回退坐标保留）
  if (markDrag.origAX != null) {
    mark.ax = markDrag.origAX + dx
    mark.ay = (markDrag.origAY ?? -7) + dy
  }
}

function onMarkDragEnd() {
  if (!markDrag.active) return
  if (markDrag.moved) {
    saveMarks() // 拖动结束持久化新位置
    const moved = marks.value.find((m2) => m2.id === markDrag.id) || allMarks.value.find((m2) => m2.id === markDrag.id)
    if (moved) persistMark(moved, 'update')
  }
  // 未移动则交给 click 处理（打开详情）
  markDrag.active = false
}

function onMarkClick(mark: PcMark) {
  if (markDrag.moved) return // 拖动产生的 click 不打开
  openDetail(mark)
}

// ---------- 右键新建 ----------
function onContextMenu(e: MouseEvent) {
  const target = e.target as HTMLElement
  // 输入控件/浮层上：不弹评论框，但也不显示系统菜单（避免误触）
  if (target.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""], .pc-bubble, .pc-side, .pc-preview')) {
    e.preventDefault()
    return
  }
  // 其余位置：阻止系统右键菜单，弹出评论框
  e.preventDefault()
  emojiOpen.value = false
  detail.mark = null
  detailOffset.x = 0
  detailOffset.y = 0
  composer.show = true
  composer.x = Math.min(e.clientX, window.innerWidth - 360)
  composer.y = Math.min(e.clientY, window.innerHeight - 240)
  composer.targetEl = target // 右键命中元素：提交时反查锚定字段（Figma 风格锚定，跨设备不漂移）
  // 命中评论层自身元素（既有锚点图标/气泡）时按坐标反查底层页面元素（否则向上找不到字段容器）
  if (target.closest('.pc-mark, .pc-bubble, .page-comment-layer')) {
    const below = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el instanceof HTMLElement && !el.closest('.page-comment-layer'))
    if (below) composer.targetEl = below as HTMLElement
  }
  composer.text = ''
  composer.images = []
  composer.files = []
  nextTick(() => createInputRef.value?.focus())
}

const composerStyle = computed(() => ({ left: composer.x + 'px', top: composer.y + 'px' }))
const canSend = computed(() => !!(composer.text.trim() || composer.images.length || composer.files.length))

function closeComposer() {
  composer.show = false
  emojiOpen.value = false
}

// ---------- 附件 ----------
function pickImage() { pickAttachment('create', 'image') }
function pickFile() { pickAttachment('create', 'file') }

// 附件选择路由：新建气泡 / 编辑评论 / 回复 三处共用一组隐藏 input
let attachTarget: 'create' | 'edit' | 'reply' = 'create'
function pickAttachment(target: 'create' | 'edit' | 'reply', kind: 'image' | 'file') {
  attachTarget = target
  if (kind === 'image') imageInputRef.value?.click()
  else fileInputRef.value?.click()
}

function onImagePicked(e: Event) {
  const files = (e.target as HTMLInputElement).files
  if (!files) return
  Array.from(files).forEach((f) => {
    if (f.size > 400 * 1024) {
      if (!confirm(`图片「${f.name}」超过 400KB，可能较大，仍要添加吗？`)) return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const url = String(reader.result)
      if (attachTarget === 'edit') editing.images.push(url)
      else if (attachTarget === 'reply') detail.replyImages.push(url)
      else composer.images.push(url)
    }
    reader.readAsDataURL(f)
  })
  ;(e.target as HTMLInputElement).value = ''
}

function onFilePicked(e: Event) {
  const files = (e.target as HTMLInputElement).files
  if (!files) return
  Array.from(files).forEach((f) => {
    if (f.size > 15 * 1024 * 1024) {
      Modal.warning({ title: '文件过大', content: `「${f.name}」超过 15MB，无法添加`, okText: '知道了' })
      return
    }
    // 与图片一致：base64 内嵌持久化（blob: URL 刷新即失效，不可用）
    const reader = new FileReader()
    reader.onload = () => {
      const item = { name: f.name, size: f.size, type: f.type || 'application/octet-stream', blob: String(reader.result), rev: Date.now() }
      if (attachTarget === 'edit') editing.files.push(item)
      else if (attachTarget === 'reply') detail.replyFiles.push(item)
      else composer.files.push(item)
    }
    reader.readAsDataURL(f)
  })
  ;(e.target as HTMLInputElement).value = ''
}

function submitCreate() {
  if (!canSend.value) return
  // 弹窗开着 → 归属弹窗，记录弹窗内相对坐标；否则记页面文档坐标
  const modalEl = visibleModalElFn()
  const mr = modalEl?.querySelector('.ant-modal')?.getBoundingClientRect()
  const inModal = modalOpen.value && !!mr
  // 弹窗内区分两类锚定区域：
  // - 滚动内容区（滚动容器可视范围内）：存内容坐标（视觉位置+当前滚动量），滚动跟随渲染时贴在字段旁不飘
  // - 固定区（页签栏/标题等容器上方）：存弹窗坐标，不加滚动量（该区锚点贴弹窗本体渲染，加滚动量会飘进内容区）
  const host = modalScrollHost.value
  const off = scrollHostOffset.value
  const relX = composer.x + 18 - (mr?.left || 0)
  const relY = composer.y + 26 - (mr?.top || 0)
  const inHostX = !!host && relX >= off.x
  const inHostY = !!host && relY >= off.y
  // 字段锚定：右键命中元素向上找带标签的字段容器（如"支座型式"单元格）→
  // 记录 anchorLabel + 相对字段偏移，渲染时按字段元素实时定位（跨设备不漂移）；
  // x/y 仍存内容坐标作回退（字段不存在/标签变更时按坐标渲染）；右键点视口坐标作兜底：命中字段间隙/展开控件时按坐标就近锚定最近可见字段
  const field = inModal && inHostY ? findAnchorField(composer.targetEl, composer.x + 18, composer.y + 26) : null
  const mark: PcMark = {
    id: uid(),
    x: inModal ? Math.max(0, relX + (inHostX ? (host?.scrollLeft || 0) : 0)) : composer.x + 18 + window.scrollX,
    y: inModal ? Math.max(0, relY + (inHostY ? (host?.scrollTop || 0) : 0)) : composer.y + 26 + window.scrollY,
    anchorLabel: field?.label,
    resolved: false,
    createdAt: Date.now(),
    pagePath: route.path,
    pageTitle: pageTitleOf(route.path),
    belongModal: inModal ? activeModalTitle.value : undefined,
    // 层级归属：固定区锚点（页签栏/标题附近，有滚动容器且创建点在容器上方）= 弹窗级，不记页签，
    // 切换页签仍显示；滚动内容区锚点 = 页签级，仅记彼时的所属页签（如普查表内字段说明）
    modalLevel: inModal && !!host && relY < off.y,
    belongTab: inModal && !(host && relY < off.y) && activeModalTab.value ? activeModalTab.value : undefined,
    comments: [{
      id: uid(),
      author: AUTHOR,
      time: Date.now(),
      text: composer.text.trim(),
      images: [...composer.images],
      files: composer.files.map((f) => ({ ...f })),
    }],
  }
  marks.value.push(mark)
  if (!allMarks.value.some((m) => m.id === mark.id)) allMarks.value.push(mark) // 乐观更新聚合列表（说明列表立即可见）
  saveMarks()
  persistMark(mark, 'create')
  closeComposer()
}

// ---------- 详情 ----------
const detailStyle = computed(() => {
  if (!detail.mark) return {}
  const m = detail.mark
  // 与弹窗态同规则：统一放图标右下侧；图标靠视口右侧时收缩宽度而非翻转（与图标脱节乱飘）
  const vw = window.innerWidth
  const vh = window.innerHeight
  const mx = m.x - window.scrollX // 图标视口 x（页面态锚点即文档坐标）
  const my = m.y - window.scrollY
  const availW = vw - 8 - (mx + 30)
  let x = mx + 30 + detailOffset.x
  let y = my + 8 + detailOffset.y
  let bw = 420
  if (availW >= 300 && availW < 420) bw = availW
  else if (availW < 300) {
    x = Math.max(8, mx - 438) + detailOffset.x
    const leftAvail = mx - 8
    if (leftAvail < 300 && leftAvail >= 200) bw = Math.min(420, leftAvail)
  }
  if (y + 400 > vh) y = Math.max(12, vh - 412) // 屏底不足：上收到屏内（极端情况，保可见优先）
  return { left: x + 'px', top: y + 'px', ...(bw !== 420 ? { width: bw + 'px' } : {}) }
})

function openDetail(mark: PcMark) {
  composer.show = false
  detailOffset.x = 0
  detailOffset.y = 0
  detail.mark = mark
  detail.reply = ''
  detail.replyImages = []
  detail.replyFiles = []
  cancelEdit()
  ensureModalRectTracking() // 详情打开时确保矩形已同步（避免动画期旧值）
  // 弹窗内锚点：若在滚动容器深处（视口外），自动滚动到锚点附近（点列表项/切页签后都可定位）
  // 延时等待：页签切换/弹窗刚打开时内容区重建，滚动容器尺寸稳定后再滚
  if (mark.belongModal) setTimeout(() => maybeScrollModalToMark(mark), 320)
}

// 锚定字段锚点：字段在当前视口外时滚到可视位置（其余坐标锚点沿用内容坐标计算）
function maybeScrollModalToMark(m: PcMark) {
  const host = modalScrollHost.value
  if (!host || !modalOpen.value) return
  let visY: number
  if (m.anchorLabel) {
    const field = getAnchorFieldEl(m.anchorLabel)
    if (!field) return // 字段不在当前页签：不滚动
    visY = field.getBoundingClientRect().top - host.getBoundingClientRect().top
  } else {
    const off = scrollHostOffset.value
    const contentY = m.y - off.y
    if (contentY < 0) return // 固定区锚点：不随滚动，永远可见
    visY = contentY - host.scrollTop
  }
  if (visY >= 0 && visY <= host.clientHeight - 40) return // 已在可视区
  const target = Math.max(0, Math.min(host.scrollHeight - host.clientHeight, host.scrollTop + visY - host.clientHeight / 3))
  if (Math.abs(host.scrollTop - target) < 4) return
  host.scrollTo({ top: target, behavior: 'smooth' })
}

function closeAll() {
  composer.show = false
  detail.mark = null
  emojiOpen.value = false
  filterMenuOpen.value = false
  removeConfirm.show = false
  removeCommentConfirmId.value = ''
  cancelEdit()
}

// 点击外部区域：只关临时浮层（新建框/表情面板/删除确认），不动详情气泡——
// 说明详情点外部不关闭（2026-12 需求），仅 ✕/Esc/路由切换/切页签等主动操作关闭
// （评论删除的“确认删除”武装态有 3 秒自动解除计时器，无需在此重置；编辑中内容保留不丢失）
function closeTransient() {
  composer.show = false
  emojiOpen.value = false
  removeConfirm.show = false
}

const canReply = computed(() => !!(detail.reply.trim() || detail.replyImages.length || detail.replyFiles.length))

function submitReply() {
  if (!detail.mark || !canReply.value) return
  detail.mark.comments.push({
    id: uid(),
    author: AUTHOR,
    time: Date.now(),
    text: detail.reply.trim(),
    images: [...detail.replyImages],
    files: detail.replyFiles.map((f) => ({ ...f })),
  })
  detail.reply = ''
  detail.replyImages = []
  detail.replyFiles = []
  saveMarks()
  if (detail.mark) persistMark(detail.mark, 'update')
}

// ---------- 评论编辑 ----------
const editing = reactive({ id: '', text: '', restore: '', images: [] as string[], files: [] as PcFile[] })
const canSaveEdit = computed(() => !!(editing.text.trim() || editing.images.length || editing.files.length))

function startEdit(c: PcComment) {
  editing.id = c.id
  editing.text = c.text
  editing.restore = c.text
  editing.images = [...(c.images || [])]
  editing.files = (c.files || []).map((f) => ({ ...f }))
  nextTick(() => {
    const boxes = document.querySelectorAll('.pc-edit-box textarea')
    const box = boxes[boxes.length - 1] as HTMLTextAreaElement | undefined // 弹窗版/页面版取当前可见的最后者
    box?.focus()
  })
}

function cancelEdit() {
  editing.id = ''
  editing.text = ''
  editing.restore = ''
  editing.images = []
  editing.files = []
}

function saveEdit(c: PcComment) {
  if (!detail.mark || !canSaveEdit.value) return
  c.text = editing.text.trim()
  c.images = [...editing.images]
  c.files = editing.files.map((f) => ({ ...f }))
  c.edited = true
  // 编辑保存后时间戳更新为最近编辑时间（“已编辑”旁边展示的就是该时间）
  c.time = Date.now()
  cancelEdit()
  saveMarks()
  persistMark(detail.mark, 'update')
}

// ---------- 单条评论删除（行内二次确认；全部删光后连锚点一起删除） ----------
const removeCommentConfirmId = ref('')
let removeCommentConfirmTimer: number | undefined

function onRemoveCommentBtn(c: PcComment) {
  if (removeCommentConfirmId.value === c.id) {
    doRemoveComment(c)
    return
  }
  removeCommentConfirmId.value = c.id
  window.clearTimeout(removeCommentConfirmTimer)
  removeCommentConfirmTimer = window.setTimeout(() => { removeCommentConfirmId.value = '' }, 3000)
}

function doRemoveComment(c: PcComment) {
  if (!detail.mark) return
  const idx = detail.mark.comments.findIndex((x) => x.id === c.id)
  if (idx > -1) detail.mark.comments.splice(idx, 1)
  removeCommentConfirmId.value = ''
  window.clearTimeout(removeCommentConfirmTimer)
  if (!detail.mark.comments.length) {
    // 评论已全部删除：锚点无内容，随整组删除
    doRemoveMark()
    return
  }
  saveMarks()
  persistMark(detail.mark, 'update')
}

function toggleResolved() {
  if (!detail.mark) return
  detail.mark.resolved = !detail.mark.resolved
  saveMarks()
  persistMark(detail.mark, 'update')
}

/* ---- 说明关联需求编码：弹窗标题栏下拉选择，选项来自设置页已录入编码，label 直接显示编码+名称 ---- */
const markReqOptions = computed(() =>
  reqCodes.value.length
    ? reqCodes.value.map((c) => ({ label: reqOptionLabel(c), value: c }))
    : [{ label: '请先在设置中录入需求编码', value: '__none__', disabled: true }],
)

function setMarkReqCode(code: unknown) {
  if (!detail.mark) return
  detail.mark.reqCode = typeof code === 'string' && code && code !== '__none__' ? code : undefined
  saveMarks()
  persistMark(detail.mark, 'update')
}

const removeConfirm = reactive({ show: false, x: 0, y: 0 })

function confirmRemoveMark() {
  if (!detail.mark) return
  const rect = detailRef.value?.getBoundingClientRect()
  // 显示在气泡头部下方，避免遮挡操作按钮
  removeConfirm.x = Math.min((rect?.left || 200) + 120, window.innerWidth - 244)
  removeConfirm.y = Math.max((rect?.top || 60) + 52, 70)
  removeConfirm.show = true
}

function doRemoveMark() {
  if (!detail.mark) return
  const idx = marks.value.findIndex((m) => m.id === detail.mark!.id)
  if (idx > -1) marks.value.splice(idx, 1)
  const aidx = allMarks.value.findIndex((m) => m.id === detail.mark!.id)
  if (aidx > -1) allMarks.value.splice(aidx, 1) // 乐观更新：列表立即可见
  saveMarks()
  deleteMarkRemote(detail.mark.id)
  detail.mark = null
  removeConfirm.show = false
}

// ---------- 附件预览：图片大图已支持；PDF 内嵌预览；Word/Excel 在线预览+下载 ----------
const filePreview = reactive({ show: false, name: '', src: '', url: '', mode: 'office' as 'office' | 'pdf' | 'docx' | 'raw', docxState: '' as '' | 'loading' | 'ready' | 'error', docxSource: '' })
const docxHostRef = ref<HTMLElement | null>(null)

// 指定附件在服务器的直链（API 模式；本地/降级模式用 data URL）
// ?v= 版本指纹：新附件用上传时间戳 rev；旧数据退化用“大小+评论时间”——重传必经编辑保存，
// 评论时间必更新 → URL 必变化，才能击穿浏览器已缓存的旧版（否则预览/下载一直是旧文件）；
// 服务端同步改 no-cache+ETag 协商
function fileApiUrl(mark: PcMark, c: PcComment, idx: number, f?: PcFile) {
  const v = f?.rev ?? ((f?.size || 0) + '-' + (c.time || 0))
  return `${API_BASE}/comment-files/${encodeURIComponent(mark.id)}/${encodeURIComponent(c.id)}/${idx}?v=${v}`
}

// docx/xlsx 附件预览：新开独立页签。与 DocxPreviewView/XlsxPreviewView 共享各自的 sessionStorage 中转键
const DOCX_TAB_STORE_KEY = 'pc-docx-tab-preview'
const XLSX_TAB_STORE_KEY = 'pc-xlsx-tab-preview'
function openFileTab(path: string, f: PcFile, src: string, relayKey: string): boolean {
  const params: Record<string, string> = { n: f.name, s: String(f.size || 0) }
  try {
    if (!src.startsWith('data:')) {
      params.u = src
    } else {
      // data URL 过长不能进 query：经 sessionStorage 中转（window.open 新页签会复制副本）
      sessionStorage.setItem(relayKey, JSON.stringify({ name: f.name, size: f.size, src }))
    }
    const win = window.open(router.resolve({ path, query: params }).href, '_blank')
    if (!win) {
      message.warning('新页签被浏览器拦截，请允许本站弹出新窗口')
      return false
    }
    return true
  } catch {
    return false
  }
}

function previewFile(f: PcFile, mark: PcMark, c: PcComment, idx: number) {
  // 旧版功能上传的 blob: 引用已随会话失效
  if (f.blob && f.blob.startsWith('blob:')) {
    Modal.warning({ title: '附件已失效', content: `「${f.name}」是旧版上传的临时链接，刷新后已失效。请删除该评论后重新添加附件。`, okText: '知道了' })
    return
  }
  // 图片类型：走大图预览
  if (f.type?.startsWith('image/') && f.blob) {
    previewImage(f.blob)
    return
  }
  const api = apiMode.value ? fileApiUrl(mark, c, idx, f) : ''
  const isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name)
  // PDF：浏览器原生渲染（API 直链或 data URL 均 iframe 可嵌）
  if (isPdf) {
    filePreview.show = true
    filePreview.name = f.name
    filePreview.url = api || f.blob || '#'
    filePreview.src = api || f.blob || '#'
    filePreview.mode = 'pdf'
    return
  }
  // Word（.docx）：新开独立预览页签（浏览器本地渲染 docx-preview，不依赖外网服务，内网/离线均可用）
  const isDocx = /\.docx$/i.test(f.name) || f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  const docxSrc = api || f.blob
  if (isDocx && docxSrc) {
    if (openFileTab('/preview-docx', f, docxSrc, DOCX_TAB_STORE_KEY)) return
    // sessionStorage 不可用（如容量超限）：退回旧版弹窗内预览
    filePreview.show = true
    filePreview.name = f.name
    filePreview.url = docxSrc
    filePreview.src = ''
    filePreview.mode = 'docx'
    filePreview.docxState = ''
    filePreview.docxSource = docxSrc
    return
  }
  // Excel（.xlsx/.xls）：新开独立预览页签（浏览器本地渲染 SheetJS，不依赖外网服务，内网/离线均可用）
  const isXlsx = /\.(xlsx|xlsm|xls)$/i.test(f.name)
    || f.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    || f.type === 'application/vnd.ms-excel'
  const xlsxSrc = api || f.blob
  if (isXlsx && xlsxSrc) {
    if (openFileTab('/preview-xlsx', f, xlsxSrc, XLSX_TAB_STORE_KEY)) return
    // 打开页签失败（被拦截）：退回旧 office online 弹窗（生产 api 直链可用时）
  }
  // PPT/.doc 老格式：内嵌 Microsoft Office Online 预览（需公网可访问的 API 直链；本地 dev 无公网 fallback 下载）
  if (api) {
    const abs = new URL(api, location.origin).href
    filePreview.show = true
    filePreview.name = f.name
    filePreview.url = abs
    filePreview.src = 'https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(abs)
    filePreview.mode = 'office'
  } else if (f.blob) {
    // 降级/本地模式：data URL 无法被 Office Online 访问，直接新窗打开（浏览器不识别则提示下载）
    window.open(f.blob, '_blank')
  }
}

function closeFilePreview() {
  if (filePreview.mode === 'docx') {
    // 清理已渲染内容，下次打开重新加载
    filePreview.docxState = ''
    filePreview.docxSource = ''
    if (docxHostRef.value) docxHostRef.value.innerHTML = ''
  }
  filePreview.show = false
}

// docx 预览：弹窗打开后拉取文件并渲染到容器（docx-preview 纯前端方案）
watch(
  () => [filePreview.show, filePreview.mode, docxHostRef.value] as const,
  async ([show]) => {
    if (!show || filePreview.mode !== 'docx') return
    if (filePreview.docxState === 'loading' || filePreview.docxState === 'ready') return
    await nextTick()
    const host = docxHostRef.value
    if (!host || !filePreview.docxSource) return
    filePreview.docxState = 'loading'
    try {
      const res = await fetch(filePreview.docxSource)
      if (!res.ok) throw new Error(String(res.status))
      const buf = await res.arrayBuffer()
      host.innerHTML = ''
      await renderAsync(buf, host, undefined, { className: 'pc-docx', inWrapper: true })
      filePreview.docxState = 'ready'
    } catch {
      filePreview.docxState = 'error'
    }
  },
)

function formatTime(t: number) {
  const diff = Date.now() - t
  if (diff < 60_000) return '刚刚'
  if (diff < 3600_000) return `${Math.floor(diff / 60_000)} 分钟前`
  const d = new Date(t)
  const p = (n: number) => String(n).padStart(2, '0')
  const today = new Date()
  if (d.toDateString() === today.toDateString()) return `今天 ${p(d.getHours())}:${p(d.getMinutes())}`
  return `${d.getMonth() + 1}月${d.getDate()}日 ${p(d.getHours())}:${p(d.getMinutes())}`
}

function previewImage(src: string) {
  previewImages([src], 0) /* 单图（如图片类附件）：列表仅 1 项，不显示切换按钮 */
}

/* 多图灯箱：记录图片列表与当前索引；从点击的那张开始，切换循环 */
const previewList = ref<string[]>([])
const previewIdx = ref(0)
function previewImages(list: string[], idx: number) {
  if (!list.length) return
  previewList.value = list
  previewIdx.value = Math.min(Math.max(0, idx), list.length - 1)
  previewSrc.value = list[previewIdx.value]
  resetPv()
}
function switchPreview(d: number) {
  const n = previewList.value.length
  if (n < 2) return
  previewIdx.value = (previewIdx.value + d + n) % n /* 循环切换 */
  previewSrc.value = previewList.value[previewIdx.value]
  resetPv() /* 切图后缩放/平移重置，避免上一张的视图残留 */
}

/* ---------- 图片灯箱：缩放 / 平移 / 下载 ----------
 * k = 相对基准（适应窗口尺寸）的缩放倍率；fitW/imgW = 基准显示宽 / 原始像素宽 → 实际显示比例 = k × fitW/imgW。
 * transform 同时做平移+缩放；缩放以鼠标点为锚（该点对应的图内位置不动），拖拽直接改 x/y。 */
const pv = reactive({ k: 1, x: 0, y: 0, imgW: 0, imgH: 0, fitW: 0, fitH: 0, dragging: false, sx: 0, sy: 0, ox: 0, oy: 0 })
function resetPv() {
  /* 每次打开/切换图片重置视图：适应窗口（k=1 即基准显示尺寸），拖拽/缩放状态清零 */
  Object.assign(pv, { k: 1, x: 0, y: 0, imgW: 0, imgH: 0, fitW: 0, fitH: 0, dragging: false })
}
const pvFitRatio = computed(() => (pv.imgW && pv.fitW ? pv.fitW / pv.imgW : 1))
const previewScaleText = computed(() => (pv.imgW ? Math.round(pv.k * pvFitRatio.value * 100) + '%' : '…'))
const previewIsActual = computed(() => pv.imgW > 0 && Math.abs(pv.k * pvFitRatio.value - 1) < 0.02)
const previewIsFit = computed(() => pv.k === 1 && pv.x === 0 && pv.y === 0) /* 基准未缩放未平移 = 适应窗口态 */
function closePreview() {
  previewSrc.value = ''
  previewList.value = []
  previewIdx.value = 0
}
function onPreviewImgLoad(e: Event) {
  const el = e.target as HTMLImageElement
  pv.imgW = el.naturalWidth
  pv.imgH = el.naturalHeight
  pv.fitW = el.width /* max-width/max-height 生效后的实际显示尺寸 */
  pv.fitH = el.height
}
function zoomPreviewBy(f: number, cx?: number, cy?: number) {
  const nk = Math.min(10, Math.max(0.15, pv.k * f))
  const real = nk / pv.k
  if (real === 1) return
  const W = window.innerWidth
  const H = window.innerHeight
  const mx = cx ?? W / 2
  const my = cy ?? H / 2
  /* 以 (mx,my) 为锚点缩放：保持鼠标点对应的图内位置不动 */
  pv.x = mx - W / 2 - (mx - W / 2 - pv.x) / real
  pv.y = my - H / 2 - (my - H / 2 - pv.y) / real
  pv.k = nk
}
function onPreviewWheel(e: WheelEvent) {
  zoomPreviewBy(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX, e.clientY)
}
function fitPreview() {
  pv.k = 1
  pv.x = 0
  pv.y = 0
}
function togglePreviewActual() {
  if (previewIsActual.value) {
    fitPreview()
  } else {
    pv.k = 1 / pvFitRatio.value /* 使 k×fitRatio=1 → 原始像素大小，水平居中 
     */
    pv.x = 0
    pv.y = 0
  }
}
function onPreviewDragStart(e: MouseEvent) {
  if (e.button !== 0) return
  pv.dragging = true
  pv.sx = e.clientX
  pv.sy = e.clientY
  pv.ox = pv.x
  pv.oy = pv.y
}
function onPreviewDragMove(e: MouseEvent) {
  if (!pv.dragging) return
  pv.x = pv.ox + (e.clientX - pv.sx)
  pv.y = pv.oy + (e.clientY - pv.sy)
}
function onPreviewDragEnd() {
  pv.dragging = false
}
/* 下载原图：评论图片/附件均为 base64 dataURL，直接 <a download>；名称按当前时间生成（持久化时未存文件名） */
function downloadPreview() {
  const src = previewSrc.value
  if (!src) return
  const ext = (src.match(/^data:image\/(png|jpe?g|webp|gif|bmp);/i) || [])[1] || 'png'
  const t = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  const stamp = `${t.getFullYear()}${p(t.getMonth() + 1)}${p(t.getDate())}_${p(t.getHours())}${p(t.getMinutes())}${p(t.getSeconds())}`
  const a = document.createElement('a')
  a.download = `说明图片_${stamp}.${ext.toLowerCase().replace('jpeg', 'jpg')}`
  a.href = src
  a.click()
}

// ---------- 右侧列表 ----------


const filteredMarks = computed(() => {
  if (listFilter.value === 'none') return [] // 全部隐藏
  // 固定按创建时间倒序，不随当前页/点击变化重排
  let sorted = [...allMarks.value]
  sorted.sort((a, b) => b.createdAt - a.createdAt)
  // “仅显示当前页面”叠加筛选（复选，与状态选项非互斥）
  if (onlyCurrentPage.value) sorted = sorted.filter((m) => m.pagePath === route.path)
  // 需求编码筛选叠加（选了编码则只看关联该需求的说明）
  if (reqFilter.value) sorted = sorted.filter((m) => m.reqCode === reqFilter.value)
  if (listFilter.value === 'unresolved') return sorted.filter((m) => !m.resolved)
  if (listFilter.value === 'resolved') return sorted.filter((m) => m.resolved)
  return sorted
})

// 说明列表分页：默认每页 10 条，底部 antd 翻页控件显示“共 N 条”（超过一页才出现）；
// 筛选条件变化回第一页；删条目/筛选后总页数变少时只读钳制防越界空页（watch 同步纠正页码状态）
const SIDE_PAGE_SIZE = 10
const sidePage = ref(1)
const pagedMarks = computed(() => {
  const total = filteredMarks.value.length
  const max = Math.max(1, Math.ceil(total / SIDE_PAGE_SIZE))
  const p = Math.min(sidePage.value, max)
  return filteredMarks.value.slice((p - 1) * SIDE_PAGE_SIZE, p * SIDE_PAGE_SIZE)
})
watch([listFilter, reqFilter, onlyCurrentPage], () => { sidePage.value = 1 })
watch(() => filteredMarks.value.length, (n) => {
  const max = Math.max(1, Math.ceil(n / SIDE_PAGE_SIZE))
  if (sidePage.value > max) sidePage.value = max
})

// 可读编号：按创建时间升序为每条说明生成稳定序号（1、2、3…），与随机 id 解耦；
// 筛选/排序变化不影响编号（编号绑定创建顺序），新评论追加新号，旧评论不变
const markNoMap = computed(() => {
  const map = new Map<string, number>()
  const sorted = [...allMarks.value].sort((a, b) => a.createdAt - b.createdAt)
  sorted.forEach((m, i) => map.set(m.id, i + 1))
  return map
})

function markNo(m: PcMark) {
  return markNoMap.value.get(m.id) ?? 0
}

const unresolvedCount = computed(() => allMarks.value.filter((m) => !m.resolved).length)

function lastComment(m: PcMark): PcComment {
  return m.comments[m.comments.length - 1] || { id: '', author: AUTHOR, time: m.createdAt, text: '', images: [], files: [] }
}

// 说明列表预览：显示首条内容（创建时的说明正文，含编辑结果），不随回复刷新
function previewOf(m: PcMark) {
  const c = m.comments[0] || { id: '', author: AUTHOR, time: m.createdAt, text: '', images: [], files: [] as PcFile[] }
  const t = c.text || (c.files?.length ? `[文件] ${c.files.map((f) => f.name).join('、')}` : c.images?.length ? '[图片]' : '')
  return t.length > 34 ? t.slice(0, 34) + '…' : t
}

function scrollToMark(m: PcMark) {
  const tx = m.x - window.innerWidth / 2
  const ty = m.y - window.innerHeight / 2
  window.scrollTo({ top: Math.max(0, ty), left: Math.max(0, tx), behavior: 'smooth' })
}

function jumpToMark(m: PcMark) {
  if (m.pagePath !== route.path) {
    // 跨页：切换路由，切换后自动打开
    pendingOpenId.value = m.id
    window.location.hash = '#' + m.pagePath
    return
  }
  if (m.belongModal) {
    // 弹窗已开：直接定位说明（带页签的说明先切到对应页签）
    if (modalOpen.value && activeModalTitle.value === m.belongModal) {
      if (m.belongTab && m.belongTab !== activeModalTab.value) switchModalTab(m.belongTab)
      openDetail(m)
      return
    }
    // 弹窗未开：自动点击表格行操作按钮打开对应弹窗
    tryOpenModalForMark(m)
    return
  }
  // 同页页面级评论：若弹窗开着会遮挡锚点与气泡（页面级渲染条件含 !modalOpen），
  // 先关闭弹窗再定位打开；关闭按钮不存在时直接尝试打开（无碍）
  if (modalOpen.value) {
    const closeBtn = document.querySelector('.ant-modal-wrap:not([style*="display: none"]) .ant-modal-close') as HTMLElement | null
    if (closeBtn) {
      closeBtn.click()
      const t = setInterval(() => {
        if (!modalOpen.value) {
          clearInterval(t)
          scrollToMark(m)
          openDetail(m)
        }
      }, 100)
      setTimeout(() => clearInterval(t), 3000)
      return
    }
  }
  scrollToMark(m)
  openDetail(m)
}

// 自动化兜底：弹窗状态就绪且 pendingOpenId 仍未消费时补开详情（覆盖各种竞态时序）
// 竞态场景：点击列表项自动开弹窗期间弹窗重挂载（false→true）会触发 closeAll，若无此兜底详情会被吞掉
watch([modalOpen, activeModalTitle], () => {
  if (!pendingOpenId.value || !modalOpen.value) return
  const target = marks.value.find((x) => x.id === pendingOpenId.value) || allMarks.value.find((x) => x.id === pendingOpenId.value)
  if (!target || !target.belongModal) return
  if (target.belongModal === activeModalTitle.value) {
    if (target.belongTab && target.belongTab !== activeModalTab.value) switchModalTab(target.belongTab)
    if (!detail.mark) openDetail(target) // 仅补开：用户后续手动点开的详情不覆盖
    pendingOpenId.value = ''
  }
})

// 页签切换：不属于新页签的弹窗详情气泡自动关闭（锚点已隐藏，气泡不应残留）；
// 弹窗级锚点（modalLevel，如页签栏附近的说明）不属于任何页签，切页签不关闭
watch(activeModalTab, () => {
  const m = detail.mark
  if (m && m.belongModal && m.belongTab && !m.modalLevel && m.belongTab !== activeModalTab.value) detail.mark = null
})

// 切换弹窗内页签（按页签标题文本点击；未找到或已是当前页签则忽略）
function switchModalTab(tabName: string) {
  const tabs = Array.from(document.querySelectorAll<HTMLElement>('.ant-modal-wrap:not([style*="display: none"]) .ant-tabs-tab'))
  const tab = tabs.find((t) => t.textContent?.trim() === tabName)
  if (tab && !tab.classList.contains('ant-tabs-tab-active')) tab.click()
}

const pendingOpenId = ref('')

// 根据弹窗标题自动打开：标题形如「查看道路」「编辑桥梁」→ 点列表中该动词按钮打开同名词弹窗
// attempt：跨页跳转后表格数据可能未就绪，找不到按钮时先重试等待
// 说明：评论锚点存的是弹窗内坐标、与具体记录无关（同一弹窗任何记录打开后评论都在原位），
// 因此只需打开"标题一致"的弹窗即可，无需定位到特定行
function tryOpenModalForMark(m: PcMark, attempt = 0) {
  // 匹配规则：标题去掉记录类型词 → 操作动词（查看/编辑/新增）
  const title = m.belongModal || ''
  const verb = title.startsWith('查看') ? '查看' : title.startsWith('编辑') ? '编辑' : title.startsWith('新增') ? '新增' : ''
  if (!verb) {
    // 无法识别动作（如复杂标题）：退化为提示
    Modal.info({ title: '请打开弹窗「' + title + '」后查看该说明', okText: '知道了' })
    return
  }
  // 新增：操作栏左侧的新增按钮；查看/编辑：行内第一个该动词按钮（固定列镜像行的按钮绑定同一处理器，点击同样有效）
  const btn = verb === '新增'
    ? ([...document.querySelectorAll('.action-bar-left button')].find((b) => b.textContent?.trim() === '新增') as HTMLElement | null)
    : ([...document.querySelectorAll('.ant-table-tbody button')].find((b) => b.textContent?.trim() === verb) as HTMLElement | null)
  if (!btn) {
    if (attempt < 12) {
      setTimeout(() => tryOpenModalForMark(m, attempt + 1), 250)
      return
    }
    Modal.info({ title: '当前列表未找到可打开的记录', content: '请在对应页面打开弹窗「' + title + '」后查看该说明', okText: '知道了' })
    return
  }
  btn.click()
  // 等弹窗渲染完成后打开说明详情（标题必须匹配：编辑弹窗的评论不能落在查看弹窗里；带页签的先切页签）
  pendingOpenId.value = m.id
  const t = setInterval(() => {
    if (modalOpen.value && activeModalTitle.value === title) {
      clearInterval(t)
      if (m.belongTab && m.belongTab !== activeModalTab.value) switchModalTab(m.belongTab)
      if (!detail.mark || detail.mark.id !== m.id) openDetail(m)
      pendingOpenId.value = ''
    }
  }, 120)
  setTimeout(() => clearInterval(t), 8000)
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    settingsOpen.value = false
    closeAll()
    closePreview()
    closeFilePreview()
  }
  /* 灯箱多图：←/→ 切换 */
  if (previewSrc.value && previewList.value.length > 1) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); switchPreview(-1) }
    else if (e.key === 'ArrowRight') { e.preventDefault(); switchPreview(1) }
  }
}

function onGlobalMouseDown(e: MouseEvent) {
  if (filterMenuOpen.value && !(e.target as HTMLElement).closest('.pc-filter-trigger, .pc-filter-menu')) {
    filterMenuOpen.value = false
  }
  // 点设置面板/设置按钮以外：关闭设置面板（面板自身无遮罩，同筛选菜单交互）
  if (settingsOpen.value && !(e.target as HTMLElement).closest('.pc-settings, .pc-settings-trigger')) {
    settingsOpen.value = false
  }
  // 点外面关闭临时浮层（新建框/删除确认）：弹窗态（comment 层内不渲染遮罩）时的新建气泡无遮罩可点，
  // 用全局 mousedown 判定“点在外面”即关闭；页面态新建框有 pc-mask，此处同样适用（幂等，两处都调不冲突）。
  // 详情气泡不参与：点外部不关闭说明（2026-12 需求），仅 ✕/Esc 关闭。
  // 拖动中/预览中/正在选文件不处理；点击说明列表（需要响应 jumpToMark）不关闭
  if (drag.active || markDrag.active || filePreview.show || previewSrc.value) return
  const t = e.target as HTMLElement
  // 目标节点在事件分发中已被移除（如 antd select 清除按钮：mousedown 即清值并删节点，
  // 冒泡到 document 时节点已脱离 DOM，closest 找不到气泡容器会被误判为“点外面”导致气泡被关）→ 直接豁免
  if (!t.isConnected) return
  // ant-select 下拉选项浮层渲染在 body 层（不在 .pc-bubble 内），点击选项不视为“点外面”
  // （否则弹窗内下拉框选中一项时整个详情气泡被误关闭，关联保存失效）
  if (t.closest('.pc-bubble, .pc-side, .pc-preview, .pc-confirm, input[type=file], .pc-emoji-panel, .ant-select-dropdown')) return
  if (t.closest('input, textarea, select')) return // 原生控件交互不视为“点外面”
  if (composer.show || removeConfirm.show) {
    closeTransient()
  }
}

onMounted(() => {
  if (isPreviewPage.value) return // 预览页签不初始化评论层（无定时器/监听开销）
  loadMarks()
  loadAllMarks()
  // 多人共享模式：尝试联通评论服务（成功则迁移旧数据 + SSE 实时同步；失败降级 localStorage 单机模式）
  loadAllFromServer().then(() => {
    if (apiMode.value) {
      connectCommentSSE()
      loadSettings().then(() => {
        // 预加载需求目录（编码→名称）：关联下拉/筛选下拉选项的悬停提示用。
        // 注意须在 loadSettings 完成后判断（reqCodes 是异步拉取，早了恒为空 → 预加载不触发）
        if (reqCodes.value.length && !reqPanel.list.length && !reqPanel.error) loadRequirementOptions()
      })
    }
  })
  refreshModalState()
  modalObserver = new MutationObserver(() => refreshModalState())
  modalObserver.observe(document.body, { childList: true, subtree: true })
  // 低频轮询兜底：antd Modal 关闭后 wrap 保留在 DOM（仅 style 变化），重开时无 childList 变化，
  // MutationObserver 无法感知，modalOpen 会残留旧值（图标/详情/点击分支全部失效）。轮询与 observer 互补。
  modalPollTimer = window.setInterval(refreshModalState, 300)
  document.addEventListener('contextmenu', onContextMenu)
  document.addEventListener('keydown', onKeydown)
  document.addEventListener('mousemove', onDragMove)
  document.addEventListener('mouseup', endDrag)
  document.addEventListener('mousedown', onGlobalMouseDown)
  // 捕获阶段监听所有滚动（scroll 不冒泡、容器滚动也能捕到）：驱动弹窗滚动容器 hostScrollTop 响应式更新，
  // 详情气泡随内容滚动实时贴住锚点（否则固定在打开瞬间的位置，与图标脱节）
  document.addEventListener('scroll', onCaptureScroll, true)
  document.addEventListener('mousemove', onMarkDragMove)
  document.addEventListener('mouseup', onMarkDragEnd)
  document.addEventListener('mousemove', onSideDragMove)
  document.addEventListener('mouseup', onSideDragEnd)
  window.addEventListener('resize', ensureModalRectTracking) // 窗口变化弹窗重新居中
})

onBeforeUnmount(() => {
  modalObserver?.disconnect()
  if (modalPollTimer != null) clearInterval(modalPollTimer)
  stopModalRectTracking()
  if (commentSSE) { commentSSE.close(); commentSSE = null }
  window.removeEventListener('resize', ensureModalRectTracking)
  document.removeEventListener('contextmenu', onContextMenu)
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('mousemove', onDragMove)
  document.removeEventListener('mouseup', endDrag)
  document.removeEventListener('mousedown', onGlobalMouseDown)
  document.removeEventListener('scroll', onCaptureScroll, true)
  document.removeEventListener('mousemove', onMarkDragMove)
  document.removeEventListener('mouseup', onMarkDragEnd)
  document.removeEventListener('mousemove', onSideDragMove)
  document.removeEventListener('mouseup', onSideDragEnd)
})

watch(() => route.path, () => {
  closeAll()
  if (apiMode.value) loadAllFromServer() // API 模式：切页后从服务器刷新（保持最新他人数据）
  else { loadMarks(); loadAllMarks() }
  // 跨页跳转后自动打开目标说明
  if (pendingOpenId.value) {
    const target = (apiMode.value ? allMarks.value : marks.value).find((m) => m.id === pendingOpenId.value)
    pendingOpenId.value = ''
    if (target) {
      nextTick(() => {
        // 弹窗评论：需先在新页面自动打开对应弹窗；页面评论：直接打开详情
        if (target.belongModal) tryOpenModalForMark(target)
        else openDetail(target)
      })
    }
  }
})
</script>

<style lang="scss" scoped>
.page-comment-layer {
  position: absolute;

  // 下拉选项/选中态：编码右侧直接跟需求名称（编码主体蓝、名称次色，超宽截断）
  .pc-req-opt-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    max-width: 100%;

    .pc-req-opt-code {
      color: #2A64FF;
      font-weight: 600;
      flex-shrink: 0;
    }

    .pc-req-opt-title {
      color: rgba(0, 0, 0, 0.55);
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
  top: 0;
  left: 0;
  width: 100%;
  pointer-events: none;
  z-index: 9990;
}

// ---------- 锚点图标（备忘录样式） ----------
// 弹窗内：ant-modal 需要定位上下文
:global(.ant-modal) {
  position: relative;
}

.pc-in-modal {
  // 弹窗内气泡仍用视口坐标系：fixed 不受 .ant-modal(relative) 影响，
  // 右键记录的 clientX/Y 直接生效，气泡出现在鼠标位置
  position: fixed !important;
}

.pc-mark-modal {
  position: absolute !important;
  z-index: 1200;
}

.pc-mark {
  position: absolute;
  z-index: 95; // 图标仅在无弹窗时显示
  width: 52px;
  height: 36px;
  margin: -8px 0 0 -26px;
  pointer-events: auto;
  cursor: grab;

  &.dragging {
    cursor: grabbing;
    opacity: 0.85;
    transform: scale(1.12);
  }
  filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.28));
  transition: transform 0.12s ease;

  &:hover {
    transform: scale(1.15);
  }
}

// ---------- 气泡通用 ----------
.pc-bubble {
  position: fixed;
  width: 340px;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 6px 28px rgba(0, 0, 0, 0.18), 0 1px 4px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(0, 0, 0, 0.06);
  pointer-events: auto;
  z-index: 1100; // 高于 ant-modal(1000)：弹窗上右键新建的气泡可见
  user-select: none;

  // 详情气泡：标题栏含编码+需求名称内联展示，比创建气泡略宽（420）
  &.pc-detail {
    width: 420px;
  }

  &.dragging {
    box-shadow: 0 14px 40px rgba(0, 0, 0, 0.26), 0 2px 8px rgba(0, 0, 0, 0.14);
    opacity: 0.96;
  }

  &::before {
    content: '';
    position: absolute;
    left: 14px;
    top: -8px;
    width: 0;
    height: 0;
    border-right: 9px solid transparent;
    border-bottom: 9px solid #2A64FF;
  }
}

.pc-mask {
  position: fixed;
  inset: 0;
  pointer-events: auto;
  z-index: 1090; // 高于 ant-modal(1000)，弹窗内操作气泡时背景遮罩
}

.pc-divider {
  height: 1px;
  background: rgba(0, 0, 0, 0.07);
  margin: 0 4px;
}

// ---------- 新建 ----------
.pc-create-input {
  padding: 12px 14px 6px;

  textarea {
    width: 100%;
    border: none;
    outline: none;
    resize: none;
    font-size: 14px;
    line-height: 22px;
    color: rgba(0, 0, 0, 0.85);
    background: transparent;
    user-select: text;

    &::placeholder {
      color: rgba(0, 0, 0, 0.25);
    }
  }
}

.pc-attach-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 0 8px;

  .pc-attach-item {
    position: relative;
    display: inline-flex;
    align-items: center;
    max-width: 100%;

    img {
      height: 44px;
      border-radius: 6px;
      border: 1px solid rgba(0, 0, 0, 0.1);
    }

    .pc-file-chip {
      font-size: 12px;
      color: #2A64FF;
      background: #f5f7ff;
      border-radius: 6px;
      padding: 5px 8px;
      max-width: 240px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .pc-attach-del {
      position: absolute;
      top: -7px;
      right: -7px;
      width: 16px;
      height: 16px;
      line-height: 15px;
      text-align: center;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.55);
      color: #fff;
      font-size: 11px;
      cursor: pointer;
    }
  }
}

.pc-create-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 10px 9px;
  cursor: move; // 兼作拖动手柄

  // 工具栏空隙区域也响应拖动
  .pc-create-tools {
    flex: 1;
  }
}

.pc-create-tools {
  display: flex;
  align-items: center;
  gap: 2px;
  position: relative;

  &.small .pc-tool {
    width: 24px;
    height: 24px;
    font-size: 13px;
  }

  .pc-tool {
    width: 30px;
    height: 30px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    border-radius: 6px;
    cursor: pointer;

    &:hover {
      background: rgba(0, 0, 0, 0.05);
    }

    &.drag-hint {
      cursor: move;
      color: rgba(42, 100, 255, 0.55);
    }
  }
}

.pc-emoji-panel {
  position: absolute;
  bottom: 40px;
  left: 0;
  width: 208px;
  background: #fff;
  border-radius: 10px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.16);
  padding: 8px;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 2px;

  span {
    font-size: 18px;
    text-align: center;
    cursor: pointer;
    border-radius: 5px;

    &:hover {
      background: rgba(0, 0, 0, 0.06);
    }
  }
}

.pc-send {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: #2A64FF;
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover:not(:disabled) {
    background: #1d54e0;
  }

  &:disabled {
    background: rgba(0, 0, 0, 0.12);
    cursor: not-allowed;

    svg {
      color: rgba(255, 255, 255, 0.85);
    }
  }

  &.small {
    width: 26px;
    height: 26px;

    svg {
      width: 13px;
      height: 13px;
    }
  }
}

// ---------- 详情 ----------
.pc-detail {
  display: flex;
  flex-direction: column;
  max-height: 400px;

  .pc-detail-head {
    display: flex;
    align-items: center;
    padding: 10px 12px 8px;
    cursor: move; // 拖动手柄

    .pc-detail-title {
      font-size: 15px;
      font-weight: 600;
      color: rgba(0, 0, 0, 0.88);
    }

    .pc-detail-count {
      display: none; // 标题栏空间让给编码+需求名称内联展示（评论数可在评论区直观感知）
    }

    // 标题栏需求编码关联下拉：紧跟标题，不影响右侧操作按钮；选中态显示编码+名称（过长截断）
    .pc-req-select {
      margin-left: 8px;
      width: 244px;
      min-width: 150px;
      flex: 0 1 244px; // 空间紧张时收缩，名称截断省略
    }

    .pc-detail-actions {
      margin-left: auto;
      display: flex;
      gap: 2px;

      .pc-head-btn {
        width: 28px;
        height: 28px;
        border: none;
        background: transparent;
        border-radius: 6px;
        cursor: pointer;
        color: rgba(0, 0, 0, 0.6);
        display: inline-flex;
        align-items: center;
        justify-content: center;

        svg {
          width: 16px;
          height: 16px;
        }

        &:hover {
          background: rgba(0, 0, 0, 0.06);
        }

        &.active {
          color: #52c41a;

          &:hover {
            background: rgba(82, 196, 26, 0.12);
          }
        }

        &.danger:hover {
          color: #ff4d4f;
          background: rgba(255, 77, 79, 0.1);
        }
      }
    }
  }

  .pc-comments {
    flex: 1;
    overflow-y: auto;
    padding: 8px 12px;
    max-height: 250px;
  }

  .pc-empty {
    text-align: center;
    color: rgba(0, 0, 0, 0.3);
    font-size: 13px;
    padding: 18px 0;
  }

  .pc-comment {
    display: flex;
    gap: 9px;
    padding: 7px 0;

    .pc-avatar {
      flex: none;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: #6e7b8c;
      color: #fff;
      font-size: 13px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .pc-comment-main {
      min-width: 0;
      flex: 1;

      .pc-comment-meta {
        display: flex;
        align-items: baseline;
        gap: 8px;

        .pc-comment-author {
          font-size: 13px;
          font-weight: 600;
          color: rgba(0, 0, 0, 0.85);
        }

        .pc-comment-time {
          font-size: 11px;
          color: rgba(0, 0, 0, 0.35);
        }

        .pc-comment-edited {
          font-size: 11px;
          color: #2A64FF;
        }

        .pc-edit-btn {
          border: none;
          background: none;
          color: rgba(0, 0, 0, 0.35);
          font-size: 12px;
          cursor: pointer;
          padding: 0 2px;
          line-height: 1;

          &:hover { color: #2A64FF; }

          &.del:hover { color: #ff4d4f; }

          &.del.confirming {
            color: #fff;
            background: #ff4d4f;
            border-radius: 5px;
            padding: 1px 6px;
            font-size: 10.5px;
          }
        }
      }

      // 编辑框
      .pc-edit-box {
        margin-top: 4px;

        textarea {
          width: 100%;
          box-sizing: border-box;
          border: 1.5px solid rgba(42, 100, 255, 0.45);
          border-radius: 8px;
          padding: 8px 10px;
          font-size: 13px;
          line-height: 19px;
          resize: vertical;
          outline: none;
          background: #fff;

          &:focus { border-color: #2A64FF; }
        }

        .pc-edit-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 4px;
        }

        .pc-edit-actions {
          display: flex;
          gap: 8px;

          button {
            font-size: 12px;
            border-radius: 6px;
            padding: 4px 14px;
            cursor: pointer;
            border: 1px solid rgba(0, 0, 0, 0.12);
            background: #fff;
            color: rgba(0, 0, 0, 0.65);

            &.pc-edit-save {
              background: #2A64FF;
              border-color: #2A64FF;
              color: #fff;

              &:disabled { opacity: 0.45; cursor: not-allowed; }
            }
          }
        }
      }

      .pc-comment-text {
        font-size: 13px;
        line-height: 20px;
        color: rgba(0, 0, 0, 0.75);
        word-break: break-word;
        white-space: pre-wrap;
        user-select: text;
      }

      .pc-comment-imgs {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 6px;

        img {
          max-width: 150px;
          max-height: 110px;
          border-radius: 6px;
          border: 1px solid rgba(0, 0, 0, 0.1);
          cursor: zoom-in;
        }
      }

      .pc-comment-files {
        margin-top: 6px;
        display: flex;
        flex-direction: column;
        gap: 4px;

        .pc-file-link {
          font-size: 12px;
          color: #2A64FF;
          background: #f5f7ff;
          border-radius: 6px;
          padding: 5px 8px;
          max-width: 260px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }
  }

  .pc-reply {
    display: flex;
    gap: 9px;
    padding: 10px 12px 12px;

    .pc-avatar {
      flex: none;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: #6e7b8c;
      color: #fff;
      font-size: 13px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .pc-reply-box {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
      background: rgba(0, 0, 0, 0.04);
      border: 1.5px solid transparent;
      border-radius: 10px;
      padding: 6px 8px;

      &.focused {
        background: #fff;
        border-color: #2A64FF;
      }

      textarea {
        width: 100%;
        border: none;
        outline: none;
        background: transparent;
        resize: none;
        font-size: 13px;
        line-height: 20px;
        max-height: 90px;
        color: rgba(0, 0, 0, 0.85);
        user-select: text;

        &::placeholder {
          color: rgba(0, 0, 0, 0.3);
        }
      }

      .pc-attach-preview { padding: 2px 0 0; }

      .pc-reply-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
    }
  }

  .pc-resolved-bar {
    text-align: center;
    font-size: 12px;
    color: #52c41a;
    background: rgba(82, 196, 26, 0.08);
    padding: 6px 0;
    border-radius: 0 0 13px 13px;
  }
}

// ---------- 右侧说明列表 ----------
.pc-side {
  position: fixed;
  top: 76px;
  right: 16px;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 10px;
  pointer-events: auto;
  z-index: 98;

  &.collapsed {
    // 收起：只剩右侧圆形按钮
    .pc-side-body {
      display: none;
    }

    gap: 0;
  }

  .pc-side-body {
    display: flex;
    flex-direction: column;
    width: 292px;
    max-height: calc(100vh - 100px);
    background: #fff;
    border-radius: 12px;
    border: 1px solid rgba(0, 0, 0, 0.06);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.16);
    // 注意：不可用 overflow:hidden（会裁掉向下弹出的筛选菜单），圆角裁剪交给内部滚动区
  }

  // 自由拖动定位使用 right 锚定：以按钮右侧为基准
  &.free-pos {
    right: auto;
  }

  .pc-side-head {
    position: relative;
    padding: 12px 14px 10px;

    .pc-side-title {
      font-size: 15px;
      font-weight: 600;
      color: rgba(0, 0, 0, 0.88);
      display: block;
      flex: 1; // 右侧弹性撑开：标题与筛选按钮保持呼吸间距
      margin-bottom: 0;
    }

    display: flex;
    align-items: center;

    // 设置入口：头部小图标按钮（齿轮），与筛选按钮同行
    .pc-icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border: 1px solid rgba(0, 0, 0, 0.12);
      background: #fff;
      border-radius: 7px;
      color: rgba(0, 0, 0, 0.65);
      cursor: pointer;
      padding: 0;
      flex-shrink: 0;
      margin-right: 8px; // 与右侧筛选按钮保持间隔，不紧贴

      svg {
        width: 16px;
        height: 16px;
      }

      &:hover {
        border-color: rgba(42, 100, 255, 0.5);
        color: #2A64FF;
      }

      &.on {
        border-color: rgba(42, 100, 255, 0.5);
        background: rgba(42, 100, 255, 0.08);
        color: #2A64FF;
      }
    }

    // 设置面板：白底卡片（与说明列表同风格），无遮罩，Esc/✕/点外部关闭
    .pc-settings {
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      width: 420px;
      max-width: calc(100vw - 32px);
      z-index: 40;
      background: #fff;
      border: 1px solid rgba(0, 0, 0, 0.08);
      border-radius: 12px;
      box-shadow: 0 10px 36px rgba(0, 0, 0, 0.18);
      overflow: hidden;

      .pc-settings-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px 10px;
        border-bottom: 1px solid rgba(0, 0, 0, 0.06);

        .pc-settings-title {
          font-size: 15px;
          font-weight: 600;
          color: rgba(0, 0, 0, 0.88);
        }

        .pc-settings-close {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border: none;
          background: transparent;
          border-radius: 6px;
          color: rgba(0, 0, 0, 0.45);
          cursor: pointer;
          padding: 0;

          svg {
            width: 14px;
            height: 14px;
          }

          &:hover {
            background: rgba(0, 0, 0, 0.06);
            color: rgba(0, 0, 0, 0.88);
          }
        }
      }

      .pc-settings-sec {
        padding: 12px 14px;

        .pc-settings-sec-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;

          .pc-settings-sec-title {
            font-size: 13px;
            font-weight: 600;
            color: rgba(0, 0, 0, 0.88);
            position: relative;
            padding-left: 8px;

            &::before {
              content: '';
              position: absolute;
              left: 0;
              top: 3px;
              bottom: 3px;
              width: 3px;
              border-radius: 2px;
              background: #2A64FF;
            }
          }

          .pc-settings-sec-meta {
            font-size: 12px;
            color: rgba(0, 0, 0, 0.45);
          }
        }

        .pc-settings-sec-desc {
          margin-top: 4px;
          font-size: 12px;
          line-height: 1.5;
          color: rgba(0, 0, 0, 0.45);
        }

        .pc-settings-loading,
        .pc-req-empty {
          margin-top: 10px;
          padding: 18px 0;
          text-align: center;
          font-size: 12px;
          color: rgba(0, 0, 0, 0.45);
        }

        .pc-settings-error {
          margin-top: 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 14px 0;
          font-size: 12px;
          color: #ff4d4f;

          button {
            border: 1px solid rgba(42, 100, 255, 0.4);
            background: #fff;
            color: #2A64FF;
            font-size: 12px;
            padding: 3px 14px;
            border-radius: 6px;
            cursor: pointer;

            &:hover {
              background: rgba(42, 100, 255, 0.06);
            }
          }
        }

        .pc-req-list {
          margin-top: 8px;
          max-height: 300px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .pc-req-item {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          border: 1px solid transparent;
          background: #f7f8fa;
          border-radius: 8px;
          padding: 7px 10px;
          cursor: pointer;
          text-align: left;
          font-size: 12px;

          &:hover {
            background: #f0f4ff;
            border-color: rgba(42, 100, 255, 0.25);
          }

          &.on {
            background: rgba(42, 100, 255, 0.08);
            border-color: rgba(42, 100, 255, 0.45);
          }

          .pc-req-code {
            flex-shrink: 0;
            color: #2A64FF;
            font-weight: 600;
            font-variant-numeric: tabular-nums;
          }

          .pc-req-name {
            flex: 1;
            min-width: 0;
            color: rgba(0, 0, 0, 0.78);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .pc-req-mark {
            flex-shrink: 0;
            width: 18px;
            height: 18px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            border: 1px solid rgba(0, 0, 0, 0.15);
            color: rgba(0, 0, 0, 0.35);
            font-size: 12px;
            line-height: 1;
          }

          &.on .pc-req-mark {
            border-color: transparent;
            background: #2A64FF;
            color: #fff;
          }
        }
      }
    }

    .pc-filter-trigger {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: 1px solid rgba(0, 0, 0, 0.12);
      background: #fff;
      color: rgba(0, 0, 0, 0.65);
      font-size: 12px;
      padding: 5px 10px;
      border-radius: 7px;
      cursor: pointer;

      svg {
        width: 14px;
        height: 14px;
      }

      .caret {
        width: 12px;
        height: 12px;
        transition: transform 0.15s;
      }

      &:hover {
        border-color: rgba(42, 100, 255, 0.5);
        color: #2A64FF;
      }

      &.on {
        border-color: rgba(42, 100, 255, 0.5);
        color: #2A64FF;
        font-weight: 600;
      }
    }

    .pc-filter-menu {
      position: absolute;
      left: 14px;
      right: 14px;
      top: calc(100% + 6px); // 贴头部下方，不依赖写死坐标；可溢出面板（容器不裁剪）
      z-index: 30;
      background: #23262d;
      border-radius: 10px;
      padding: 5px;
      box-shadow: 0 8px 26px rgba(0, 0, 0, 0.3);

      .pc-filter-divider {
        height: 1px;
        background: rgba(255, 255, 255, 0.12);
        margin: 4px 6px;
      }

      .pc-filter-opt {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        border: none;
        background: transparent;
        color: rgba(255, 255, 255, 0.88);
        font-size: 13px;
        padding: 8px 10px;
        border-radius: 7px;
        cursor: pointer;
        text-align: left;

        .pc-filter-check {
          width: 14px;
          flex: none;
          color: #fff;
          font-weight: 700;
        }

        .pc-filter-count {
          margin-left: auto;
          color: rgba(255, 255, 255, 0.45);
          font-size: 12px;
        }

        &:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        &.on {
          background: rgba(255, 255, 255, 0.08);
        }
      }
    }
  }

  // 需求编码筛选行：头部下方独立一行（与状态筛选叠加非互斥）
  // 注意：模板上是 .pc-side-body 的直接子级（与 .pc-side-head 平级），样式不可嵌在 .pc-side-head 内（否则选择器匹配不到）
  .pc-req-filter-row {
    display: flex;
    align-items: center;
    justify-content: center; // 标签+下拉整体居中
    column-gap: 12px;
    padding: 0 14px 10px;

    .pc-req-filter-label {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.55);
      flex-shrink: 0;
    }

      .pc-req-filter-select {
        flex: 1 1 0;
        min-width: 0;
        max-width: 224px; // 选“编码+名称”时容纳更多文字，过长截断
      }
  }

  .pc-side-list {
    flex: none; // 不随内容伸缩：高度恒定为 10 条满页的基准（线上实测 675px），条数少时保持高度留白，面板不跳变
    height: 675px;
    max-height: calc(100vh - 225px); // 小视口收缩保可见（900 高视口正好 675；body 自身还有 100vh-100 上限叠加约束）
    overflow-y: auto;
    padding: 4px 8px 10px;
  }

  // 底部翻页条：恒显，固定面板底部（不随列表滚动），左“共 N 条”+ 紧凑页码；持有容器底圆角
  .pc-side-foot {
    flex-shrink: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 6px 10px 8px;
    border-top: 1px solid rgba(22, 119, 255, 0.1);
    background: rgba(242, 248, 255, 0.65);
    border-radius: 0 0 12px 12px;

    .ant-pagination {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.65);
    }
  }

  .pc-side-empty {
    text-align: center;
    color: rgba(0, 0, 0, 0.3);
    font-size: 13px;
    padding: 26px 0;
  }

  .pc-side-item {
    display: flex;
    gap: 9px;
    padding: 10px 8px;
    border-radius: 9px;
    cursor: pointer;
    transition: background 0.12s;

    &:hover {
      background: rgba(0, 0, 0, 0.045);
    }

    &.active {
      background: rgba(42, 100, 255, 0.08);
    }

    .pc-avatar.small {
      flex: none;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #6e7b8c;
      color: #fff;
      font-size: 12px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .pc-side-item-main {
      min-width: 0;
      flex: 1;

      .pc-side-item-meta {
        display: flex;
        align-items: center;

        .pc-side-item-anchor {
          font-size: 12.5px;
          color: #2A64FF;
          font-weight: 500;
          flex: 1;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }

        // 关联需求编码徽标（说明弹窗标题栏关联后展示）
        .pc-side-item-req {
          flex-shrink: 0;
          margin-left: 6px;
          padding: 0 6px;
          height: 17px;
          display: inline-flex;
          align-items: center;
          border-radius: 9px;
          background: rgba(42, 100, 255, 0.1);
          color: #2A64FF;
          font-size: 11px;
          font-weight: 600;
          line-height: 1;
        }

        .pc-side-item-check {
          color: #52c41a;

          svg {
            width: 14px;
            height: 14px;
          }
        }

        .pc-side-item-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #ff4d4f;
        }
      }

      .pc-side-item-author {
        font-size: 12px;
        color: rgba(0, 0, 0, 0.45);
        margin-top: 3px;
      }

      .pc-side-item-text {
        font-size: 13px;
        color: rgba(0, 0, 0, 0.78);
        line-height: 19px;
        margin-top: 3px;
        word-break: break-word;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    &.resolved .pc-side-item-text {
      color: rgba(0, 0, 0, 0.4);
    }
  }

  .pc-side-toggle {
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    cursor: grab;
    border: 1px solid rgba(0, 0, 0, 0.1);
    background: #fff;
    box-shadow: 0 3px 14px rgba(0, 0, 0, 0.14);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #2A64FF;
    position: relative;
    transition: transform 0.15s;

    svg {
      width: 20px;
      height: 20px;
    }

    &:hover {
      transform: scale(1.06);
    }

    &.grabbing {
      cursor: grabbing;
      transform: scale(1.15);
    }

    .pc-side-badge {
      position: absolute;
      top: -3px;
      right: -3px;
      min-width: 17px;
      height: 17px;
      line-height: 17px;
      text-align: center;
      border-radius: 9px;
      background: #ff4d4f;
      color: #fff;
      font-size: 11px;
      font-weight: 600;
      padding: 0 4px;
    }
  }
}

// ---------- 删除二次确认 ----------
.pc-confirm {
  position: fixed;
  width: 232px;
  background: #23262d;
  border-radius: 10px;
  padding: 12px;
  box-shadow: 0 10px 32px rgba(0, 0, 0, 0.3);
  pointer-events: auto;
  z-index: 1200; // 高于详情气泡(1100)与遮罩(1090)

  .pc-confirm-text {
    color: rgba(255, 255, 255, 0.92);
    font-size: 13px;
    line-height: 20px;
  }

  .pc-confirm-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 10px;

    button {
      font-size: 12px;
      padding: 4px 14px;
      border-radius: 6px;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.25);
      background: transparent;
      color: rgba(255, 255, 255, 0.85);
    }

    .pc-confirm-ok {
      background: #ff4d4f;
      border-color: #ff4d4f;
      color: #fff;

      &:hover {
        background: #e03c3e;
      }
    }

    .pc-confirm-cancel:hover {
      background: rgba(255, 255, 255, 0.12);
    }
  }
}

// ---------- 图片预览（灯箱）：缩放/平移/下载 ----------
.pc-preview {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.72);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: zoom-out;
  pointer-events: auto;

  /* 仅主图（直接子代，> 界定）：文件预览盒内的 docx 插图不受影响 */
  > img {
    max-width: 88vw;
    max-height: 84vh;
    border-radius: 6px;
    cursor: grab;
    user-select: none;
    -webkit-user-drag: none;
    box-shadow: 0 8px 40px rgba(0, 0, 0, 0.5);

    &.grabbing {
      cursor: grabbing;
    }
  }

  .pc-pv-toolbar {
    position: absolute;
    bottom: 26px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 2px;
    background: rgba(28, 33, 41, 0.92);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    padding: 5px 8px;
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.4);
  }

  .pc-pv-btn {
    min-width: 32px;
    height: 30px;
    padding: 0 9px;
    border: none;
    border-radius: 7px;
    background: transparent;
    color: #dfe7f1;
    font-size: 13px;
    font-family: inherit;
    line-height: 1;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;

    &:hover {
      background: rgba(255, 255, 255, 0.14);
    }

    &.on {
      background: #1677ff;
      color: #fff;
    }

    &.dl {
      color: #ffd666;
    }
  }

  .pc-pv-scale {
    min-width: 44px;
    text-align: center;
    color: #c6d2df;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    padding: 6px 2px;
  }

  .pc-pv-count {
    min-width: 42px;
    text-align: center;
    color: #c6d2df;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    padding: 6px 2px 6px 4px;
  }

  .pc-pv-nav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 44px;
    height: 44px;
    border: none;
    border-radius: 50%;
    background: rgba(28, 33, 41, 0.66);
    color: #eef3f9;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.35);

    &:hover {
      background: rgba(28, 33, 41, 0.92);
    }

    &.prev { left: 22px; }
    &.next { right: 22px; }
  }

  .pc-pv-sep {
    width: 1px;
    height: 16px;
    background: rgba(255, 255, 255, 0.16);
    margin: 0 5px;
  }
}

// ---------- 文件预览（PDF 原生 / Office 在线） ----------
.pc-file-preview {
  cursor: default;

  /* 灯箱改版后主图只约束直接子 img；此处保留旧版对预览盒内图片（如 docx 插图）的约束，行为不变 */
  img {
    max-width: 88vw;
    max-height: 88vh;
    border-radius: 8px;
  }

  .pc-file-box {
    width: min(960px, 92vw);
    height: min(86vh, 880px);
    background: #fff;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 12px 48px rgba(0, 0, 0, 0.32);
  }

  .pc-file-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 14px;
    border-bottom: 1px solid #eef0f3;

    .pc-file-name {
      font-size: 13.5px;
      font-weight: 600;
      color: rgba(0, 0, 0, 0.85);
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      max-width: 60%;
    }

    .pc-file-acts {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .pc-file-act {
      font-size: 12.5px;
      color: #2A64FF;
      cursor: pointer;
      border: 1px solid rgba(42, 100, 255, 0.35);
      background: #fff;
      border-radius: 6px;
      padding: 4px 10px;
      text-decoration: none;

      &:hover { background: rgba(42, 100, 255, 0.06); }

      &.close { color: rgba(0, 0, 0, 0.55); border-color: rgba(0, 0, 0, 0.15); }
    }
  }

  .pc-file-body {
    flex: 1;
    min-height: 0;

    iframe {
      width: 100%;
      height: 100%;
      display: block;
    }

    .pc-file-tip {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: rgba(0, 0, 0, 0.45);
      font-size: 13px;
    }

    // Word 纯前端预览（docx-preview）：灰底衬托白色分页视图，等比排版与 Word 一致
    .pc-docx-body {
      height: 100%;
      background: #f5f6f8;
      overflow: hidden;

      .pc-docx-host {
        height: 100%;
        overflow: auto;
        padding: 16px 0;

        :deep(.pc-docx-wrapper) {
          padding: 0 !important;
          background: transparent;
        }

        :deep(.pc-docx) {
          background: #fff;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.14);
          margin-bottom: 16px;
        }
      }
    }
  }

  .pc-file-foot {
    padding: 8px 14px;
    font-size: 12px;
    color: rgba(0, 0, 0, 0.4);
    border-top: 1px solid #eef0f3;
    background: #fafbfc;
  }
}

</style>
