# 发送邮箱验证码

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /auth/send-verification-code:
    post:
      summary: 发送邮箱验证码
      deprecated: false
      description: ''
      tags:
        - Auth
      parameters:
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
              required:
                - email
              x-apifox-orders:
                - email
            example:
              email: test@example.com
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: object
                    properties:
                      expire_in:
                        type: integer
                      dev_code:
                        type: string
                    required:
                      - expire_in
                      - dev_code
                    x-apifox-orders:
                      - expire_in
                      - dev_code
                required:
                  - code
                  - message
                  - data
                x-apifox-orders:
                  - code
                  - message
                  - data
              example:
                code: 0
                message: 验证码已发送（dev环境可包含dev_code）
                data:
                  expire_in: 300
                  dev_code: '123456'
          headers: {}
          x-apifox-name: 示例 200
      security: []
      x-apifox-folder: Auth
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/7313732/apis/api-367858690-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: http://127.0.0.1:8000
    description: 'Bohack Local '
security: []

```
# 用户注册

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /auth/register:
    post:
      summary: 用户注册
      deprecated: false
      description: ''
      tags:
        - Auth
      parameters:
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                username:
                  type: string
                email:
                  type: string
                password:
                  type: string
                verification_code:
                  type: string
              required:
                - username
                - email
                - password
                - verification_code
              x-apifox-orders:
                - username
                - email
                - password
                - verification_code
            example:
              username: demo
              email: test@example.com
              password: demo_pass_123
              verification_code: '123456'
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: object
                    properties:
                      userId:
                        type: integer
                      username:
                        type: string
                      email:
                        type: string
                    required:
                      - userId
                      - username
                      - email
                    x-apifox-orders:
                      - userId
                      - username
                      - email
                required:
                  - code
                  - message
                  - data
                x-apifox-orders:
                  - code
                  - message
                  - data
              example:
                code: 0
                message: 注册成功
                data:
                  userId: 1
                  username: demo
                  email: test@example.com
          headers: {}
          x-apifox-name: 示例 200
      security: []
      x-apifox-folder: Auth
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/7313732/apis/api-367858691-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: http://127.0.0.1:8000
    description: 'Bohack Local '
security: []

```
# 用户登录（用户名）

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /auth/login:
    post:
      summary: 用户登录（用户名）
      deprecated: false
      description: ''
      tags:
        - Auth
      parameters:
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                username:
                  type: string
                password:
                  type: string
              required:
                - username
                - password
              x-apifox-orders:
                - username
                - password
            example:
              username: demo
              password: demo_pass_123
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: object
                    properties:
                      access_token:
                        type: string
                      refresh_token:
                        type: string
                      token_type:
                        type: string
                    required:
                      - access_token
                      - refresh_token
                      - token_type
                    x-apifox-orders:
                      - access_token
                      - refresh_token
                      - token_type
                required:
                  - code
                  - message
                  - data
                x-apifox-orders:
                  - code
                  - message
                  - data
              example:
                code: 0
                message: 登录成功
                data:
                  access_token: <jwt>
                  refresh_token: <jwt>
                  token_type: bearer
          headers: {}
          x-apifox-name: 示例 200
      security: []
      x-apifox-folder: Auth
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/7313732/apis/api-367858692-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: http://127.0.0.1:8000
    description: 'Bohack Local '
security: []

```
# 用户登录（邮箱）

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /auth/login:
    post:
      summary: 用户登录（邮箱）
      deprecated: false
      description: ''
      tags:
        - Auth
      parameters:
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                password:
                  type: string
              required:
                - email
                - password
              x-apifox-orders:
                - email
                - password
            example:
              email: test@example.com
              password: demo_pass_123
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: object
                    properties:
                      access_token:
                        type: string
                      refresh_token:
                        type: string
                      token_type:
                        type: string
                    required:
                      - access_token
                      - refresh_token
                      - token_type
                    x-apifox-orders:
                      - access_token
                      - refresh_token
                      - token_type
                required:
                  - code
                  - message
                  - data
                x-apifox-orders:
                  - code
                  - message
                  - data
              example:
                code: 0
                message: 登录成功
                data:
                  access_token: <jwt>
                  refresh_token: <jwt>
                  token_type: bearer
          headers: {}
          x-apifox-name: 示例 200
      security: []
      x-apifox-folder: Auth
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/7313732/apis/api-367858693-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: http://127.0.0.1:8000
    description: 'Bohack Local '
security: []

```
# 获取当前用户信息

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /user/profile:
    get:
      summary: 获取当前用户信息
      deprecated: false
      description: ''
      tags:
        - User
      parameters:
        - name: Authorization
          in: header
          description: ''
          required: true
          example: Bearer {{access_token}}
          schema:
            type: string
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: object
                    properties:
                      userId:
                        type: integer
                      username:
                        type: string
                      email:
                        type: string
                      avatarUrl:
                        type: 'null'
                      bio:
                        type: 'null'
                      phone:
                        type: 'null'
                      role:
                        type: string
                        enum: ['contestant', 'experiencer', 'visitor', 'admin']
                    required:
                      - userId
                      - username
                      - email
                      - avatarUrl
                      - bio
                      - phone
                      - role
                    x-apifox-orders:
                      - userId
                      - username
                      - email
                      - avatarUrl
                      - bio
                      - phone
                      - role
                required:
                  - code
                  - message
                  - data
                x-apifox-orders:
                  - code
                  - message
                  - data
              example:
                code: 0
                message: OK
                data:
                  userId: 1
                  username: demo
                  email: test@example.com
                  avatarUrl: null
                  bio: null
                  phone: null
                  role: visitor
          headers: {}
          x-apifox-name: 示例 200
      security: []
      x-apifox-folder: User
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/7313732/apis/api-367858694-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: http://127.0.0.1:8000
    description: 'Bohack Local '
security: []

```
# 更新当前用户信息

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /user/profile:
    put:
      summary: 更新当前用户信息
      deprecated: false
      description: ''
      tags:
        - User
      parameters:
        - name: Authorization
          in: header
          description: ''
          required: true
          example: Bearer {{access_token}}
          schema:
            type: string
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                name:
                  type: string
                bio:
                  type: string
                phone:
                  type: string
                avatarUrl:
                  type: string
              required:
                - name
                - bio
                - phone
                - avatarUrl
              x-apifox-orders:
                - name
                - bio
                - phone
                - avatarUrl
            example:
              name: demo_new
              bio: hello
              phone: '+8613800000000'
              avatarUrl: https://example.com/a.png
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: object
                    properties:
                      userId:
                        type: integer
                      username:
                        type: string
                      email:
                        type: string
                      avatarUrl:
                        type: string
                      bio:
                        type: string
                      phone:
                        type: string
                    required:
                      - userId
                      - username
                      - email
                      - avatarUrl
                      - bio
                      - phone
                    x-apifox-orders:
                      - userId
                      - username
                      - email
                      - avatarUrl
                      - bio
                      - phone
                required:
                  - code
                  - message
                  - data
                x-apifox-orders:
                  - code
                  - message
                  - data
              example:
                code: 0
                message: OK
                data:
                  userId: 1
                  username: demo_new
                  email: test@example.com
                  avatarUrl: https://example.com/a.png
                  bio: hello
                  phone: '+8613800000000'
          headers: {}
          x-apifox-name: 示例 200
      security: []
      x-apifox-folder: User
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/7313732/apis/api-367858695-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: http://127.0.0.1:8000
    description: 'Bohack Local '
security: []

```
# 提交报名问卷

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /registration:
    post:
      summary: 提交报名问卷
      deprecated: false
      description: ''
      tags:
        - Registration
      parameters:
        - name: Authorization
          in: header
          description: ''
          required: true
          example: Bearer {{access_token}}
          schema:
            type: string
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                teamName:
                  type: string
                leader:
                  type: boolean
                note:
                  type: string
              required:
                - teamName
                - leader
                - note
              x-apifox-orders:
                - teamName
                - leader
                - note
            example:
              teamName: A队
              leader: true
              note: first
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: object
                    properties:
                      registrationId:
                        type: integer
                      userId:
                        type: integer
                      teamName:
                        type: string
                      leader:
                        type: boolean
                      note:
                        type: string
                    required:
                      - registrationId
                      - userId
                      - teamName
                      - leader
                      - note
                    x-apifox-orders:
                      - registrationId
                      - userId
                      - teamName
                      - leader
                      - note
                required:
                  - code
                  - message
                  - data
                x-apifox-orders:
                  - code
                  - message
                  - data
              example:
                code: 0
                message: OK
                data:
                  registrationId: 10
                  userId: 1
                  teamName: A队
                  leader: true
                  note: first
          headers: {}
          x-apifox-name: 示例 200
      security: []
      x-apifox-folder: Registration
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/7313732/apis/api-367858696-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: http://127.0.0.1:8000
    description: 'Bohack Local '
security: []

```
# 获取报名状态

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /registration/status:
    get:
      summary: 获取报名状态
      deprecated: false
      description: ''
      tags:
        - Registration
      parameters:
        - name: Authorization
          in: header
          description: ''
          required: true
          example: Bearer {{access_token}}
          schema:
            type: string
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: object
                    properties:
                      registrationId:
                        type: integer
                      userId:
                        type: integer
                      teamName:
                        type: string
                      leader:
                        type: boolean
                      note:
                        type: string
                      status:
                        type: string
                    required:
                      - registrationId
                      - userId
                      - teamName
                      - leader
                      - note
                      - status
                    x-apifox-orders:
                      - registrationId
                      - userId
                      - teamName
                      - leader
                      - note
                      - status
                required:
                  - code
                  - message
                  - data
                x-apifox-orders:
                  - code
                  - message
                  - data
              example:
                code: 0
                message: OK
                data:
                  registrationId: 10
                  userId: 1
                  teamName: A队
                  leader: true
                  status: pending
                  note: first
          headers: {}
          x-apifox-name: 示例 200
      security: []
      x-apifox-folder: Registration
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/7313732/apis/api-367858697-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: http://127.0.0.1:8000
    description: 'Bohack Local '
security: []

```
# 提交项目

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /project:
    post:
      summary: 提交项目
      deprecated: false
      description: ''
      tags:
        - Project
      parameters:
        - name: Authorization
          in: header
          description: ''
          required: true
          example: Bearer {{access_token}}
          schema:
            type: string
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                title:
                  type: string
                description:
                  type: string
                repoUrl:
                  type: string
                demoUrl:
                  type: string
              required:
                - title
                - description
                - repoUrl
                - demoUrl
              x-apifox-orders:
                - title
                - description
                - repoUrl
                - demoUrl
            example:
              title: My Project
              description: Cool desc
              repoUrl: https://github.com/me/proj
              demoUrl: https://demo.example.com
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: object
                    properties:
                      projectId:
                        type: integer
                      title:
                        type: string
                      description:
                        type: string
                      repoUrl:
                        type: string
                      demoUrl:
                        type: string
                    required:
                      - projectId
                      - title
                      - description
                      - repoUrl
                      - demoUrl
                    x-apifox-orders:
                      - projectId
                      - title
                      - description
                      - repoUrl
                      - demoUrl
                required:
                  - code
                  - message
                  - data
                x-apifox-orders:
                  - code
                  - message
                  - data
              example:
                code: 0
                message: OK
                data:
                  projectId: 1
                  title: My Project
                  description: Cool desc
                  repoUrl: https://github.com/me/proj
                  demoUrl: https://demo.example.com
          headers: {}
          x-apifox-name: 示例 200
      security: []
      x-apifox-folder: Project
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/7313732/apis/api-367858698-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: http://127.0.0.1:8000
    description: 'Bohack Local '
security: []

```
# 获取我的项目列表

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /project/my:
    get:
      summary: 获取我的项目列表
      deprecated: false
      description: ''
      tags:
        - Project
      parameters:
        - name: Authorization
          in: header
          description: ''
          required: true
          example: Bearer {{access_token}}
          schema:
            type: string
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: array
                    items:
                      type: object
                      properties:
                        projectId:
                          type: integer
                        title:
                          type: string
                        description:
                          type: string
                        repoUrl:
                          type: string
                        demoUrl:
                          type: string
                        createdAt:
                          type: string
                      x-apifox-orders:
                        - projectId
                        - title
                        - description
                        - repoUrl
                        - demoUrl
                        - createdAt
                required:
                  - code
                  - message
                  - data
                x-apifox-orders:
                  - code
                  - message
                  - data
              example:
                code: 0
                message: OK
                data:
                  - projectId: 1
                    title: My Project
                    description: Cool desc
                    repoUrl: https://github.com/me/proj
                    demoUrl: https://demo.example.com
                    createdAt: '2025-01-01T00:00:00Z'
          headers: {}
          x-apifox-name: 示例 200
      security: []
      x-apifox-folder: Project
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/7313732/apis/api-367858699-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: http://127.0.0.1:8000
    description: 'Bohack Local '
security: []

```
# 获取项目详情

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /project/{projectId}:
    get:
      summary: 获取项目详情
      deprecated: false
      description: ''
      tags:
        - Project
      parameters:
        - name: projectId
          in: path
          description: ''
          required: true
          example: '1'
          schema:
            type: string
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: object
                    properties:
                      projectId:
                        type: integer
                      title:
                        type: string
                      description:
                        type: string
                      repoUrl:
                        type: string
                      demoUrl:
                        type: string
                    required:
                      - projectId
                      - title
                      - description
                      - repoUrl
                      - demoUrl
                    x-apifox-orders:
                      - projectId
                      - title
                      - description
                      - repoUrl
                      - demoUrl
                required:
                  - code
                  - message
                  - data
                x-apifox-orders:
                  - code
                  - message
                  - data
              example:
                code: 0
                message: OK
                data:
                  projectId: 1
                  title: My Project
                  description: Cool desc
                  repoUrl: https://github.com/me/proj
                  demoUrl: https://demo.example.com
          headers: {}
          x-apifox-name: 示例 200
      security: []
      x-apifox-folder: Project
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/7313732/apis/api-367858700-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: http://127.0.0.1:8000
    description: 'Bohack Local '
security: []

```
# 文件上传（图片）

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /upload/image:
    post:
      summary: 文件上传（图片）
      deprecated: false
      description: ''
      tags:
        - Upload
      parameters:
        - name: Authorization
          in: header
          description: ''
          required: true
          example: Bearer {{access_token}}
          schema:
            type: string
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: object
                    properties:
                      url:
                        type: string
                      size:
                        type: integer
                      mime:
                        type: string
                      filename:
                        type: string
                    required:
                      - url
                      - size
                      - mime
                      - filename
                    x-apifox-orders:
                      - url
                      - size
                      - mime
                      - filename
                required:
                  - code
                  - message
                  - data
                x-apifox-orders:
                  - code
                  - message
                  - data
              example:
                code: 0
                message: OK
                data:
                  url: https://example.com/xxx.jpg
                  size: 12345
                  mime: image/jpeg
                  filename: xxx.jpg
          headers: {}
          x-apifox-name: 示例 200
      security: []
      x-apifox-folder: Upload
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/7313732/apis/api-367858701-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: http://127.0.0.1:8000
    description: 'Bohack Local '
security: []

```
