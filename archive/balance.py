"""《岁时纪》纸面校核。只使用 Python 标准库，不读取存档或改动游戏。"""
from fractions import Fraction as Q

TERMS = '谷雨 立夏 芒种 夏至 小暑 大暑 立秋 处暑 秋分 寒露 霜降 立冬 小雪 冬至 小寒 大寒 立春 雨水'.split()


def stats(n):
    # 用十分位整数规避 floor(1.4 * 15) 一类浮点误差。
    body, spirit, wit, presence, sense = [
        base + rate * (n - 1) // 10 + 3 * (n // 5)
        for base, rate in [(10, 20), (8, 18), (6, 15), (5, 12), (7, 14)]]
    return (body, spirit, wit, presence, sense,
            40 + 6 * body + 2 * (n - 1), 20 + 3 * spirit)


def xp(n):
    return 40 * n + 10 * n * n


def ledger(missed=(), mill=True, price=12):
    """第 j 气少接一单时，把 j 放入 missed。新水碓于夏至末建好。"""
    balance, building, total_paid, total_interest = 4300, 0, 0, 0
    for j, term in enumerate(TERMS, 1):
        n = 1 if j == 1 else j + 1
        rate_bp = 500 - 2 * stats(n)[4]
        interest = (balance * rate_bp + 5000) // 10000
        jobs = 1 if j in missed else 2
        pearls = 5 + 10 + 10 * jobs
        building += 15
        if mill and j == 4:
            building -= 50
        sell = pearls - 10 - 15
        produce = 10 + 5 * jobs + 5 * int(mill and j > 4)
        assert min(sell, building) >= 0
        available = 20 + price * (sell + produce)
        paid = min(available, balance + interest)
        balance += interest - paid
        total_paid += paid
        total_interest += interest
        assert 4300 + total_interest == total_paid + balance
        yield (term, n, rate_bp, jobs, interest, paid, balance)
        if balance == 0:
            return


def fight(level, reserve, armor, depth, beta, cooldown=6, stages=1):
    """每秒一次有效行动。每层满账后，含末层，停 4 秒记岁。"""
    body, spirit, _, _, _, _, mp = stats(level)
    hit = (5 + Q(body, 2)) * Q(100, 100 + armor)
    skill = hit * (1 + Q(spirit, 20)) * beta * (1 + Q(depth, 10))
    t = ready = blows = casts = 0
    for _ in range(stages):
        remaining, pool = Q(reserve, stages), mp
        casts_before = casts
        while remaining > 0:
            cost = 8 + 2 * depth
            if depth and t >= ready and pool >= cost:
                pool -= cost
                remaining -= skill
                ready = t + cooldown
                casts += 1
            else:
                pool = min(mp, pool + 1)
                remaining -= hit
                blows += 1
            t += 1
        # 每段最多 4 次寿命、1 次巧思和 1 次记忆。
        assert casts - casts_before <= 6
        if stages > 1:
            t += 4
    return round(float(hit), 2), round(float(skill), 2) if depth else '—', blows, casts, t


def main():
    total = 0
    print('等级 累计XP 体魄 灵息 巧思 威仪 时感 HP MP')
    for n in range(1, 21):
        print(n, total, *stats(n))
        assert total == 20 * (n-1) * n + 5 * (n-1) * n * (2*n-1) // 3
        if n < 20:
            total += xp(n)
    assert total == 32300 and stats(20) == (60, 54, 46, 39, 45, 438, 182)
    print('开局固定利率，五气不还', round(4300 * 1.0486 ** 5, 2))
    print('谷雨与其后各气的主线经验预算', [xp(1)+xp(2)] + [xp(n) for n in range(3,20)])
    routes = [
        ('双单无水碓', (), False, 12, 0),
        ('双单修水碓', (), True, 12, 0),
        ('留五次空档', [5,8,11,14,17], True, 12, 0),
        ('七次空档', range(5,19,2), True, 12, 3),
        ('只做一单', range(1,19), True, 12, 3063),
        ('留五次空档，单价降一', [5,8,11,14,17], True, 11, 298),
        ('谷雨只接一单', [1,5,8,11,14,17], True, 12, None),
    ]
    for name, missed, mill, price, expected in routes:
        rows = list(ledger(missed, mill, price))
        if name == '留五次空档':
            print('节气 等级 利率基点 单数 利息 实还 余额')
            for row in rows:
                print(*row)
        print(name, rows[-1][0], '委托/利息/已还/余债',
              *(sum(row[k] for row in rows) for k in (3, 4, 5)), rows[-1][-1])
        if expected is not None:
            assert rows[-1][-1] == expected
    assert next(ledger())[4:] == (209, 380, 4129)
    assert next(ledger([1]))[4:] == (209, 200, 4309)
    print('战斗  普攻 术式 普攻次数 术式次数 总秒数')
    for params in [(1,60,0,0,Q(3,2)), (10,400,20,2,Q(3,2)),
                   (13,3000,50,3,2,6,3), (20,6000,50,4,2,6,3)]:
        out = fight(*params)
        print(params[0], *out)
        lo, hi = {1:(4,8), 10:(8,15)}.get(params[0], (90,180))
        assert lo <= out[-1] <= hi
    print('全部断言通过')


if __name__ == '__main__':
    main()
